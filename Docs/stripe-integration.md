# Stripe Integration

## Overview

The parking reservation system uses Stripe Checkout to collect payment for a parking reservation. The backend creates a hosted Stripe Checkout Session, redirects the frontend user to Stripe, and treats Stripe webhooks as the authoritative source for payment completion, failure, expiration, and refund status.

The integration is implemented in the Spring Boot backend using `stripe-java` version `34.2.0`. The frontend does not collect or store card details. It requests a Checkout URL from the backend and redirects the browser to that URL.

## Architecture

```text
React frontend
    |
    | POST /reservations/{id}/payments
    v
Spring Boot ReservationController
    |
    v
ReservationService -- Stripe Java SDK --> Stripe Checkout
    |                                      |
    | stores session ID                       | redirects customer
    |                                      v
    |<---------- POST /webhook/payment <--- Stripe
    |
    v
PostgreSQL: payment + reservation status
```

Stripe is responsible for hosted payment collection and payment processing. The application is responsible for reservation ownership, reservation holds, local payment records, reservation state changes, and initiating refunds.

## Dependencies and configuration

The Stripe SDK is declared in `pom.xml`:

```xml
<dependency>
    <groupId>com.stripe</groupId>
    <artifactId>stripe-java</artifactId>
    <version>34.2.0</version>
</dependency>
```

The application reads these properties from `application.properties`:

| Property | Environment variable | Purpose |
|---|---|---|
| `stripe.secret.key` | `STRIPE_SECRET_KEY` | Server-side Stripe API secret key |
| `stripe.webhook.secret` | `STRIPE_WEBHOOK_SECRET` | Signing secret for `/webhook/payment` |
| `frontend.url` | configured property | Base URL used to construct Checkout success and cancel URLs |

Example local configuration:

```properties
stripe.secret.key=${STRIPE_SECRET_KEY}
stripe.webhook.secret=${STRIPE_WEBHOOK_SECRET}
frontend.url=http://localhost:5173
```

`StripeConfig` assigns `stripe.secret.key` to `Stripe.apiKey` during application startup. Secret values must be supplied through environment-specific secret management and must not be committed to source control.

## Reservation payment lifecycle

### 1. Reservation creation and hold

`POST /reservations` creates a reservation after validating the authenticated user, vehicle ownership, parking-space availability, and requested time range.

The reservation is saved with:

- `reservationStatus = Pending_Payment`
- `holdExpiresAt = now + 10 minutes`
- the calculated total price

The parking spot remains unavailable while the pending-payment hold is valid.

### 2. Checkout Session creation

The frontend calls:

```http
POST /reservations/{reservationId}/payments
Authorization: Bearer <JWT>
```

`ReservationService.initiateReservationPayment` verifies that the reservation belongs to the authenticated user and calls `getCheckoutSession`.

The service then:

1. Finds the application user.
2. Creates a Stripe Customer if the user has no saved Stripe customer ID.
3. Persists the Stripe customer ID on the user record.
4. Creates a Checkout Session in `payment` mode.
5. Requires billing address collection.
6. Creates one EUR line item for the reservation total.
7. Adds the reservation ID to PaymentIntent metadata.
8. Sets the success URL to `${frontend.url}/payment/success`.
9. Sets the cancel URL to `${frontend.url}/payment/failure`.
10. Saves a local `Payment` record with status `Pending` and the Stripe Checkout Session ID.
11. Returns the hosted Checkout URL to the frontend.

The frontend redirects the browser with `window.location.assign(payment.sessionUrl)`.

### Amount and currency

The reservation total is stored as a `BigDecimal`. Before it is sent to Stripe, it is converted to the smallest currency unit:

```java
reservation.getTotalPrice()
    .multiply(BigDecimal.valueOf(100))
    .longValueExact()
```

The Checkout Session uses `eur` and quantity `1`. The reservation total is therefore charged as one line item rather than using the number of reservation days or hours as Stripe quantity.

## Stripe objects used

| Stripe object | Use in this project | Local reference |
|---|---|---|
| Customer | Reusable Stripe customer for an application user | `User.stripeCustomerId` |
| Checkout Session | Hosted payment page and payment-session lookup | `Payment.paymentSessionId` |
| PaymentIntent | Underlying payment and refund target | `Payment.paymentIntentId` |
| Refund | Full refund after an eligible cancellation | Stripe event linked by PaymentIntent ID |

The local `Payment` entity stores the amount, local status, Checkout Session ID, PaymentIntent ID, and owning reservation. Raw card numbers, CVC values, and other sensitive payment details are not stored by the application.

## Webhook processing

Stripe sends events to:

```http
POST /webhook/payment
Stripe-Signature: <signature>
Content-Type: application/json
```

This endpoint is intentionally permitted without JWT authentication because it is called by Stripe. The controller verifies the raw request body and `Stripe-Signature` header with `Webhook.constructEvent` and `stripe.webhook.secret` before passing the event to `ReservationService.capturePayment`.

Invalid signatures result in an error and must not be treated as successful payment events.

### Supported events

#### `checkout.session.completed`

The service finds the local payment using the Checkout Session ID. If the reservation is already confirmed, the event is ignored to make duplicate delivery harmless. Otherwise:

1. The reservation hold expiry is checked.
2. The payment becomes `Succeeded`.
3. The PaymentIntent ID is saved.
4. The reservation becomes `Confirmed`.

If the hold has already expired, the current implementation logs a warning and returns without confirming the reservation. This case requires an explicit operational/business decision, such as automatically creating a refund.

#### `checkout.session.expired`

The local payment becomes `Failed`. If the reservation is still `Pending_Payment`, it becomes `Expired`.

#### `payment_intent.payment_failed`

The reservation ID is read from PaymentIntent metadata. The related local payment becomes `Failed`. The reservation remains pending while its application-level hold is valid so that a retry is possible.

#### `refund.created`, `refund.updated`, and `refund.failed`

The service finds the local payment using the refund's PaymentIntent ID and maps the Stripe refund status:

| Stripe refund status | Local status |
|---|---|
| `succeeded` | `Refunded` |
| `failed` or `canceled` | `Refund_Failed` |
| any other status | `Refund_Pending` |

Unknown event types are logged as unhandled and do not change local state.

## Cancellation and refunds

The cancellation endpoint is:

```http
POST /reservations/{reservationId}/cancel
Authorization: Bearer <JWT>
```

Cancellation is allowed only when:

- the reservation exists;
- it belongs to the authenticated user;
- its status is `Confirmed`;
- a local payment exists; and
- the payment status is `Succeeded`.

The service retrieves the Checkout Session, obtains its PaymentIntent ID, and creates a full Stripe refund for that PaymentIntent. It then sets:

- reservation status: `Cancelled`
- local payment status: `Refund_Pending`

The final refund state is received asynchronously through a refund webhook. Stripe refunds are returned to the original payment method; the application does not accept a replacement card for the refund.

## Local state model

### Payment statuses

```text
Pending -> Succeeded -> Refund_Pending -> Refunded
   |                      |
   v                      v
 Failed              Refund_Failed
```

`Failed` can result from a failed PaymentIntent or an expired Checkout Session. `Refund_Pending` means the application requested a refund but is waiting for Stripe's final result.

### Reservation statuses related to payment

```text
Pending_Payment --checkout.session.completed--> Confirmed
Pending_Payment --checkout.session.expired--> Expired
Pending_Payment --application hold timeout--> Expired
Confirmed       --successful cancellation/refund request--> Cancelled
```

A scheduled backend task runs every minute and marks pending reservations as `Expired` after `holdExpiresAt` has passed.

## Frontend behavior

The reservation screen displays a payment-preparation state, calls `startReservationPayment`, validates that a Checkout URL was returned, and redirects to Stripe.

The configured Stripe success and failure routes are:

- `/payment/success`
- `/payment/failure`

These pages provide user feedback only. Reservation confirmation is performed by the webhook, not by trusting the browser redirect. This is important because a customer can close the browser, revisit a success URL, or manipulate query parameters without Stripe having delivered a successful payment event.

## Local development

1. Create a Stripe test-mode account and obtain a test secret key.
2. Set `STRIPE_SECRET_KEY`.
3. Create a webhook endpoint targeting the publicly reachable backend URL plus `/webhook/payment`.
4. Subscribe to the events listed in the webhook section.
5. Set `STRIPE_WEBHOOK_SECRET` to the endpoint signing secret.
6. Start the backend and frontend with `frontend.url` matching the frontend address.
7. Use Stripe test payment details in Checkout.

For local webhook development, use a Stripe-supported forwarding tool or another secure tunnel. The endpoint must receive the unmodified request body so signature verification succeeds.

## Security requirements

- Keep `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` server-side only.
- Never expose the secret key through React, browser bundles, logs, or API responses.
- Never accept a client-supplied amount as authoritative; calculate the amount from server-side reservation data.
- Verify the authenticated user owns the reservation before creating Checkout or issuing a refund.
- Verify the `Stripe-Signature` header against the raw payload before processing webhook events.
- Treat webhooks, rather than success-page navigation, as the source of truth for payment state.
- Use separate test and live keys, webhook endpoints, and configuration values.
- Do not log full webhook payloads or sensitive payment data in production.

## Operational considerations and current limitations

The current implementation has several areas that should be reviewed before production use:

1. **Webhook idempotency:** confirmation is protected when the reservation is already `Confirmed`, but a durable event-ID table is not present. Adding event storage would make all event types explicitly idempotent.
2. **Expired hold after successful payment:** the code logs the late-payment case and returns. It does not currently create an automatic refund or clearly surface the outcome to the customer.
3. **Repeated Checkout Sessions:** the payment-initiation endpoint can create more than one Checkout Session for the same reservation. A production implementation should reuse an active session or invalidate older sessions.
4. **Refund request idempotency:** cancellation should guard against duplicate refund requests, especially around retries and network failures.
5. **Webhook error responses:** invalid signatures currently become a runtime exception. Production error handling should return an intentional 4xx response without leaking implementation details.
6. **Webhook observability:** monitor delivery failures, rejected signatures, unhandled event types, late payments, and refund failures.
7. **Configuration validation:** fail fast at startup when required Stripe secrets are missing, rather than allowing a partially configured application to start.
8. **README consistency:** the root README still describes payments as a mock system. It should be updated to reference this Stripe integration.

## Relevant source files

- `pom.xml` — Stripe Java SDK dependency.
- `src/main/resources/application.properties` — Stripe and frontend configuration.
- `src/main/java/com/geover/parking/payments/StripeConfig.java` — Stripe API-key initialization.
- `src/main/java/com/geover/parking/service/ReservationService.java` — Checkout creation, webhook event handling, expiration, and refunds.
- `src/main/java/com/geover/parking/controller/ReservationController.java` — Payment-initiation and cancellation endpoints.
- `src/main/java/com/geover/parking/controller/StripeWebhookController.java` — Signature verification and webhook entry point.
- `src/main/java/com/geover/parking/entity/Payment.java` — Local payment persistence model.
- `src/main/java/com/geover/parking/entity/PaymentStatus.java` — Local payment state values.
- `src/main/java/com/geover/parking/entity/User.java` — Persisted Stripe Customer ID.
- `frontend/src/api.js` — Frontend calls for payment initiation and cancellation.
- `frontend/src/screens/Reservation.jsx` — Redirect to Stripe Checkout.
- `frontend/src/components/Parking.jsx` — Payment success and failure screens.
