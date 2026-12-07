# Reservation and Payment Interaction

This document describes how a parking reservation and its payment work together in the current implementation. The reservation owns the booking details and availability hold; the payment owns the money movement. Neither record should be treated as independently complete.

## 1. Responsibilities

### Reservation

A reservation identifies:

- the authenticated user;
- the user's vehicle;
- the parking facility and parking spot;
- the start and end date/time;
- the calculated total price;
- the reservation status; and
- the expiration time of the temporary payment hold.

The reservation protects the selected spot while the user is completing checkout.

### Payment

A payment identifies:

- the amount expected for the reservation;
- the payment status;
- the Stripe Checkout Session ID; and
- the Stripe PaymentIntent ID after successful payment.

Each payment is associated with one reservation through `payment.reservation_id`. The payment amount is copied from the reservation's calculated `totalPrice` when the Checkout Session is created.

## 2. End-to-end lifecycle

```text
User selects spot and time
        |
        v
POST /reservations
        |
        v
Reservation: Pending_Payment
Hold: 10 minutes
        |
        v
POST /reservations/{id}/payments
        |
        v
Stripe Checkout Session + Payment: Pending
        |
        +--> checkout.session.completed
        |          |
        |          v
        |   Payment: Succeeded
        |   Reservation: Confirmed
        |
        +--> payment_intent.payment_failed
        |          |
        |          v
        |   Payment: Failed
        |   Reservation remains Pending_Payment while hold is valid
        |
        +--> checkout.session.expired / hold expires
                   |
                   v
            Payment: Failed (when a payment exists)
            Reservation: Expired
```

The browser success or failure redirect is not the source of truth. Stripe's signed webhook is the authoritative confirmation mechanism.

## 3. Creating the reservation hold

The client sends `POST /reservations` with the selected spot, vehicle, and time interval.

The backend:

1. Loads the vehicle, parking spot, and authenticated user.
2. Verifies that the vehicle belongs to the authenticated user.
3. Locks the parking spot while checking availability.
4. Rejects an overlapping reservation for the requested interval.
5. Calculates the total price from the facility rate and requested duration.
6. Sets `reservationStatus` to `Pending_Payment`.
7. Sets `holdExpiresAt` to ten minutes after creation.
8. Saves the reservation.

At this point the reservation is not confirmed and no payment has succeeded. It is a temporary hold that prevents another booking from taking the same spot during checkout.

The minimum reservation duration is one hour. Reservation times are interpreted in the parking facility's local time zone.

## 4. Starting payment

The client sends `POST /reservations/{reservationId}/payments` using the authenticated user's JWT.

The backend verifies that:

- the reservation exists; and
- the reservation belongs to the authenticated user.

It then creates or reuses a Stripe Customer for the user and creates a Stripe Checkout Session with:

- payment mode: `payment`;
- currency: `eur`;
- one line item for the reservation's total amount;
- the parking spot name and reservation ID as product information;
- the reservation ID in PaymentIntent metadata;
- a frontend success URL; and
- a frontend failure/cancel URL.

After Stripe creates the session, the backend saves a `Payment` with:

```text
amount             = reservation.totalPrice
status             = Pending
paymentSessionId   = Stripe Checkout Session ID
paymentIntentId    = empty until payment succeeds
reservation        = associated reservation
```

The response contains the Stripe Checkout URL. The frontend redirects the user there; card details are handled by Stripe and are not sent to the reservation API.

## 5. Successful payment and confirmation

Stripe sends `checkout.session.completed` to `POST /webhook/payment`.

The webhook endpoint first verifies the `Stripe-Signature` header. If the signature or payload is invalid, the event is rejected.

For a valid completed session, the backend:

1. Finds the payment by `paymentSessionId`.
2. Finds the associated reservation.
3. Ignores the event if the reservation is already `Confirmed`, making duplicate webhook delivery safe.
4. Checks that the ten-minute hold has not expired.
5. Sets the payment status to `Succeeded`.
6. Stores Stripe's PaymentIntent ID.
7. Sets the reservation status to `Confirmed`.

Only after this processing is the booking considered paid and confirmed. The frontend may show a success page immediately after returning from Stripe, but it should display the reservation as confirmed only after the backend reflects the webhook result.

## 6. Failed payment and retry behavior

When Stripe sends `payment_intent.payment_failed`:

- the payment is marked `Failed`;
- the reservation remains `Pending_Payment` if its hold is still valid; and
- the user may retry payment by starting another Checkout Session.

When Stripe sends `checkout.session.expired`, the payment is marked `Failed` and a still-pending reservation is marked `Expired`.

A scheduled backend job runs every minute and marks `Pending_Payment` reservations whose `holdExpiresAt` has passed as `Expired`. An expired reservation must not be used to complete a new payment.

## 7. Late payment after the hold expires

The webhook checks the hold expiration before confirming a completed payment. If payment completes after the hold has expired, the current code logs a warning and does not confirm the reservation.

This is an important reconciliation case: the payment may have succeeded at Stripe while the reservation remains unconfirmed. The production policy should explicitly refund that payment and mark the reservation `Expired` (or move it to a separate reconciliation state). The current implementation documents the case in logs but does not automatically create that refund.

## 8. Cancellation and refund

Cancellation is allowed only for a reservation in `Confirmed` status and only for the authenticated owner.

The client sends:

```text
POST /reservations/{reservationId}/cancel
```

The backend verifies that:

- the reservation belongs to the caller;
- the reservation is `Confirmed`;
- a payment exists; and
- the payment status is `Succeeded`.

The backend retrieves the Stripe Checkout Session, obtains its PaymentIntent ID, and creates a full refund against that PaymentIntent. No card number or replacement card is sent by the client; Stripe returns the funds to the original payment method.

After the refund request is accepted:

```text
Reservation: Confirmed  -> Cancelled
Payment:     Succeeded  -> Refund_Pending
```

Stripe later sends a refund webhook. The payment is then updated to:

- `Refunded` when the refund succeeds;
- `Refund_Failed` when Stripe reports failure or cancellation; or
- `Refund_Pending` while the outcome is still pending.

The cancellation response reports the reservation status, payment/refund status, and refund amount.

Cancellation is rejected for `Pending_Payment`, `Expired`, `Active`, `Completed`, or already `Cancelled` reservations.

## 9. State mapping

| Reservation status | Payment status | Meaning |
|---|---|---|
| `Pending_Payment` | no payment or `Pending` | Spot is held while checkout is incomplete. |
| `Pending_Payment` | `Failed` | A payment attempt failed; retry is possible while the hold remains valid. |
| `Confirmed` | `Succeeded` | Payment succeeded and the reservation is bookable. |
| `Cancelled` | `Refund_Pending` | Cancellation succeeded and Stripe refund processing has started. |
| `Cancelled` | `Refunded` | The full payment was refunded. |
| `Cancelled` | `Refund_Failed` | The reservation is cancelled but the refund requires operational follow-up. |
| `Expired` | `Failed` or no payment | The hold or Checkout Session expired before confirmation. |

The valid combination is more important than either status alone. For example, `Confirmed` with a non-succeeded payment is inconsistent and should be treated as a reconciliation error.

## 10. API interaction summary

| Step | Endpoint/event | Reservation effect | Payment effect |
|---|---|---|---|
| Create hold | `POST /reservations` | Creates `Pending_Payment`, ten-minute hold | None yet |
| Start checkout | `POST /reservations/{id}/payments` | Remains `Pending_Payment` | Creates `Pending` payment and Stripe Session |
| Checkout succeeds | `checkout.session.completed` | Becomes `Confirmed` | Becomes `Succeeded`, stores PaymentIntent ID |
| Payment fails | `payment_intent.payment_failed` | Remains pending while hold is valid | Becomes `Failed` |
| Checkout expires | `checkout.session.expired` | Becomes `Expired` | Becomes `Failed` |
| Hold expires | Scheduled job | Becomes `Expired` | Unchanged unless a Stripe event also arrives |
| Cancel | `POST /reservations/{id}/cancel` | Becomes `Cancelled` | Refund request; becomes `Refund_Pending` |
| Refund completes | `refund.*` webhook | Remains `Cancelled` | Becomes `Refunded` or `Refund_Failed` |

## 11. Consistency and security rules

- Availability must be checked on the backend at reservation creation time; frontend availability is advisory only.
- The reservation owner must be checked for payment initiation and cancellation.
- Payment confirmation must be driven by a verified Stripe webhook, not by a client redirect.
- Webhook handling must be idempotent because Stripe can deliver the same event more than once.
- Amounts must be calculated server-side and sent to Stripe in the smallest currency unit (cents).
- The reservation total and payment amount should be compared during reconciliation.
- Stripe session IDs and PaymentIntent IDs should be stored for traceability and refunds.
- Card details must never be stored in the application database.
- Refund completion is asynchronous; `Refund_Pending` is not the same as `Refunded`.

## 12. Current implementation notes

The current code creates the reservation before payment, which is necessary to obtain a reservation ID and hold the spot. Therefore, the practical rule is “payment is required before confirmation,” rather than “payment is required before any reservation row exists.”

The current implementation uses `Pending_Payment`, `Confirmed`, `Cancelled`, and `Expired` in this flow. `Active`, `Overdue`, and `Completed` exist in the enum but their scheduled transitions are not implemented yet.

The OpenAPI contract exposes the following payment-related operations:

- `POST /reservations/{reservationId}/payments`
- `POST /reservations/{reservationId}/cancel`
- `POST /webhook/payment`

See also:

- [Business rules](requirements/business-rules.md)
- [Reservation state model](analysis/state%20diagram/reservation_state_diagram-current.md)
- [OpenAPI contract](openapi.yaml)
