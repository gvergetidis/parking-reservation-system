# Preventing Two Users from Booking the Same Parking Spot

## 1. Problem being solved

Two users can submit a reservation request for the same parking spot and an overlapping time range at almost exactly the same moment. This is a concurrency problem: both requests may read the database before either request has written its new reservation.

For example, assume spot `F01-R02-S03` is free from 10:00 to 12:00. User A and User B both request that interval:

```text
10:00:00  User A checks availability: free
10:00:00  User B checks availability: free
10:00:01  User A saves a reservation
10:00:01  User B saves a reservation
```

If the availability check and the insert are not protected as one serialized operation, both users could be told that they successfully reserved the same physical spot. The frontend availability display cannot solve this problem because it is only a snapshot and multiple requests can use the same snapshot.

The authoritative decision is therefore made in the backend during `POST /reservations`.

## 2. Protection strategy

The application uses two complementary mechanisms:

1. **A database pessimistic write lock on the selected parking spot.** This serializes reservation attempts for the same spot.
2. **An overlap query that includes all reservations which currently occupy the spot.** This prevents a second request from being accepted when the first request is confirmed, active, or holding the spot while payment is pending.

The whole operation is executed inside one database transaction. The lock is acquired before the availability check and remains held until the transaction completes. Consequently, two requests for the same spot cannot perform the check-and-save part at the same time.

Requests for different spots do not block each other because they lock different parking-spot rows.

## 3. Implementation locations

The relevant implementation is in:

- `ReservationService.createReservation`
- `ParkingSpotRepository.findByIdForUpdate`
- `ParkingSpotRepository.isParkingSpotUnavailable`
- `Reservation.holdExpiresAt` and `Reservation.reservationStatus`
- `ReservationService.expirePendingReservations`

### 3.1 Transaction boundary

`createReservation` is annotated with `@Transactional`:

```java
@Transactional
public Reservation createReservation(
        ReservationRequest reservationRequest,
        Authentication authentication) {
    // lock, validate, check availability, and save
}
```

This makes the lock, availability check, and reservation insert part of the same unit of work. If validation fails or an exception is thrown, the transaction is rolled back and the reservation is not saved.

### 3.2 Pessimistic row lock

The selected spot is loaded using a dedicated repository method:

```java
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("SELECT s FROM ParkingSpot s WHERE s.id = :id")
Optional<ParkingSpot> findByIdForUpdate(@Param("id") Integer id);
```

`LockModeType.PESSIMISTIC_WRITE` asks the database for a write lock on the selected `ParkingSpot` row. In PostgreSQL, a competing transaction requesting the same lock waits until the first transaction commits or rolls back.

The service deliberately calls this method before checking availability:

```java
reservation.setParkingSpot(
    parkingSpotRepository.findByIdForUpdate(
        reservationRequest.getParkingSpot_id())
        .orElseThrow(() -> new RuntimeException("Parking spot not found")));
```

The lock is on the spot row, not on the whole parking facility and not on every reservation in the database. This keeps unrelated reservation requests concurrent while serializing requests that could conflict with one another.

### 3.3 Availability query

After the spot is locked, the service checks whether an existing reservation overlaps the requested interval:

```java
parkingSpotRepository.isParkingSpotUnavailable(
    reservation.getParkingSpot().getId(),
    reservation.getStartDateTime(),
    reservation.getEndDateTime(),
    LocalDateTime.now());
```

The query applies the standard half-open interval rule:

```text
existing.start < requested.end
AND existing.end > requested.start
```

This means that two reservations conflict when their time ranges share any time. A reservation ending exactly at 10:00 does not conflict with another reservation starting exactly at 10:00.

The query considers a spot unavailable when the overlapping reservation is:

- `Confirmed`;
- `Active`; or
- `Pending_Payment` and its `holdExpiresAt` is still in the future.

Expired, cancelled, and other non-occupying states do not block a new reservation.

If the query returns `true`, the service throws:

```text
Selected parking spot is already reserved for the selected time range
```

The transaction then rolls back and the new reservation is not inserted.

## 4. What happens in the two-user race

Assume both users request spot `F01-R02-S03` from 10:00 to 12:00 at the same time.

### User A

1. The request starts a transaction.
2. The service obtains a pessimistic write lock on the spot row.
3. The availability query finds no conflicting reservation.
4. The service calculates the price.
5. The service sets the status to `Pending_Payment`.
6. The service sets `holdExpiresAt` to ten minutes from the current time.
7. The reservation is saved and the transaction commits.

### User B

1. The request starts a transaction.
2. The service tries to lock the same spot row.
3. The database makes User B wait while User A holds the lock.
4. After User A commits, User B obtains the lock.
5. User B runs the availability query against the committed data.
6. User A's `Pending_Payment` reservation is still valid, so the query returns `true`.
7. User B receives an error and no second reservation is saved.

The result is that at most one reservation can obtain the hold for that spot and overlapping interval. User B may retry with another spot or after the first hold expires.

## 5. Pending-payment holds

The spot is protected before payment is completed. This is necessary because payment occurs in a separate Stripe Checkout flow and can take several minutes.

When a reservation is created, the service sets:

```java
reservation.setReservationStatus(ReservationStatus.Pending_Payment);
reservation.setHoldExpiresAt(LocalDateTime.now().plusMinutes(10));
```

During those ten minutes, the availability query treats the reservation as occupying the spot. This prevents another user from taking the spot while the first user is entering payment details.

The reservation is not considered fully confirmed at this point. It is a temporary, database-backed hold.

## 6. Payment confirmation and expiry

The Stripe webhook is responsible for changing a successfully paid reservation from `Pending_Payment` to `Confirmed`. Before confirming it, the webhook checks that the hold has not expired:

```java
if (reservation.getHoldExpiresAt() != null
        && reservation.getHoldExpiresAt().isBefore(LocalDateTime.now())) {
    log.warn("Payment completed after reservation hold expired: {}",
             reservation.getId());
    return;
}
```

Pending reservations whose hold deadline has passed are also processed by the scheduled method `expirePendingReservations`, which runs once per minute and changes them to `Expired`.

After a reservation is expired, it no longer matches the availability query's valid pending-payment condition, so the spot can be requested again.

The lifecycle is therefore:

```text
free
  -> Pending_Payment + ten-minute hold
      -> Confirmed after successful Stripe webhook
      -> Expired after the hold expires or checkout expires
```

## 7. Additional validation performed in the same transaction

Concurrency protection is combined with normal reservation validation:

- The requested parking spot must exist.
- The selected vehicle must exist.
- The authenticated user must exist.
- The selected vehicle must belong to the authenticated user.
- The requested interval must be valid; `Reservation` rejects an end time that is before or equal to the start time.
- The total price is calculated from server-side facility pricing, not from a client-supplied amount.

These checks ensure that a request cannot reserve a spot for another user's vehicle or manipulate the reservation price while the concurrency controls protect the spot allocation itself.

## 8. Why the lock is needed even though an availability query exists

The availability query alone is not sufficient. Without the lock, the following interleaving is possible:

```text
Transaction A: SELECT ... availability -> false
Transaction B: SELECT ... availability -> false
Transaction A: INSERT reservation
Transaction B: INSERT reservation
```

Both transactions made a correct decision based on the data they could see at that moment, but the combined result is incorrect. The pessimistic lock changes the ordering:

```text
Transaction A: lock spot -> check -> insert -> commit
Transaction B: wait for spot lock ----------------> lock -> check -> reject
```

The query supplies the business rule; the lock makes the check-and-save decision safe under concurrent requests.

## 9. Important operational assumptions

This protection depends on all reservation-creation paths using the same transactional service and the same locked lookup method. Direct database inserts or a future endpoint that checks availability without acquiring the spot lock would bypass the guarantee.

The application also depends on the database supporting row-level pessimistic locks. The configured PostgreSQL database provides this behavior. The transaction must remain active while the locked entity is checked and the reservation is saved.

The lock prevents two simultaneous requests from creating overlapping holds, but it does not make payment itself atomic with reservation creation. Payment is intentionally asynchronous: the reservation first obtains a temporary hold, and Stripe later confirms or fails the payment. The hold-expiration check and scheduled cleanup handle the gap between those operations.

## 10. Summary

The same-spot double-booking problem is solved by serializing reservation creation per parking spot and checking the complete reservation state while the lock is held:

1. Start a transaction.
2. Lock the selected parking-spot row with `PESSIMISTIC_WRITE`.
3. Check overlapping `Confirmed`, `Active`, and still-valid `Pending_Payment` reservations.
4. Reject the request if a conflict exists.
5. Otherwise create a ten-minute `Pending_Payment` hold and save it.
6. Confirm only after a valid Stripe payment webhook.
7. Expire uncompleted holds so the spot becomes available again.

This guarantees that two users competing for the same spot and overlapping time range cannot both receive a valid reservation through the normal application flow.
