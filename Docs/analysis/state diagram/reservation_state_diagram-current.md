# Reservation state model (current implementation)

## Implemented states

- `Pending_Payment` — reservation created while payment is outstanding.
- `Confirmed` — Stripe reports successful checkout.
- `Expired` — payment checkout or the reservation hold expires.
- `Cancelled` — a confirmed reservation is cancelled.

## Defined but not implemented

- `Active`
- `Completed`

These values exist in `ReservationStatus`, but the application currently has no transition logic that moves a reservation into them.

## Implemented transitions

```text
Initial -> Pending_Payment
Pending_Payment --successful payment--> Confirmed
Pending_Payment --checkout expired / hold expired--> Expired
Pending_Payment --payment failed--> Pending_Payment (retry allowed while hold is valid)
Confirmed --cancel reservation--> Cancelled
```

The existing UMLet diagram should be updated to use this flow. In particular, payment failure does not return to `Pending_Payment`; it ends in `Expired`. `Active` and `Completed` should be shown as planned states until their scheduled transitions are implemented.
