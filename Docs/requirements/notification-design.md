# Reservation Notification Design

## Purpose

The system sends email notifications to remind a user about an upcoming confirmed parking reservation. This feature is informational only. It does not calculate, create, or charge additional fees.

## Notification types

### Start reminder

Send an email one hour before the reservation starts.

The email should include:

- Parking facility name
- Parking spot
- Vehicle details, such as license plate
- Reservation date and start time
- Reservation end time
- Current reservation price

### Ending reminder

Send an email 30 minutes before the reservation ends.

The email should tell the user to retrieve the vehicle before the reservation end time. It should state that remaining beyond the reserved period may result in additional charges according to the parking facility's existing hourly price.

The email must not state an exact additional charge because additional-charge calculation and payment are outside the scope of this feature.

## Eligibility

Notifications are sent only when all of the following conditions are true:

- The reservation is confirmed and successfully paid.
- The user has a valid email address.
- The reservation has not been cancelled or expired.
- The relevant notification has not already been sent.

Pending-payment, cancelled, expired, and failed reservations must not receive reminder emails.

## Notification timing

The notification times are calculated as follows:

```text
Start reminder time = reservation start time - 1 hour
End reminder time   = reservation end time - 30 minutes
```

Reservation times are always interpreted in the local time zone of the parking facility. The same local date, time, and time zone should be used when scheduling notifications and when displaying times in emails.

The minimum reservation duration is one hour. If a notification time has already passed when a reservation becomes confirmed, the system should not send that notification late unless this policy is changed explicitly.

## Duplicate prevention

The `Reservation` entity contains two boolean fields:

```text
startReminderSent
endReminderSent
```

Both fields should initially be `false`. After an email is successfully accepted for delivery, the corresponding field should be set to `true`. A scheduled notification process must check the relevant flag before sending an email.

The flag should only be changed after a successful email-send operation. If sending fails, the flag remains `false` so that the notification can be retried.

## Proposed processing flow

1. A scheduled backend process runs periodically.
2. It finds eligible confirmed reservations whose notification time has arrived.
3. It checks the corresponding reminder boolean on each reservation.
4. It generates the appropriate email using the reservation and facility data.
5. It sends the email through the configured email service.
6. If sending succeeds, it updates the corresponding boolean field.
7. If sending fails, it logs the failure and leaves the boolean unchanged for a later retry.

The process must be safe to run repeatedly and must not send a reminder more than once for the same reservation and notification type.

## Email delivery

Email delivery should be isolated behind a dedicated email/notification service. SMTP or a transactional email provider may be used. Credentials and sender information must be supplied through environment or application configuration and must not be hard-coded.

For development, a mail-capture service such as Mailtrap may be used to verify message content without delivering real emails.

## Out of scope

This feature does not implement:

- Actual vehicle exit detection
- Overdue reservation detection
- Additional fee calculation
- Additional payment collection
- Automatic status changes to `Overdue`
- SMS or push notifications

These can be considered in a future implementation.

## Acceptance criteria

- A confirmed reservation receives a start reminder one hour before its start time.
- A confirmed reservation receives an ending reminder 30 minutes before its end time.
- Each reminder is sent at most once.
- Cancelled, expired, and pending-payment reservations receive no reminders.
- Emails use the parking facility's local time zone.
- Email failures are logged and can be retried.
- The ending email warns about possible additional charges without calculating or applying them.
