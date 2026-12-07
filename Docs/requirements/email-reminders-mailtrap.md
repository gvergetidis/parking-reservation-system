# Email Reminders and Mailtrap

## Overview

Parkly sends reservation reminder emails to registered users. The reminders are informational: they help the user arrive for a reservation and retrieve the vehicle before the reservation ends. They do not calculate, create, or collect additional charges.

Email delivery is isolated in `EmailService` and is currently implemented with the Mailtrap Java SDK. In development, Mailtrap Sandbox captures the messages so the team can inspect the recipient, subject, plain-text body, HTML body, links, and formatting without sending email to real users.

Relevant implementation files:

- `src/main/java/com/geover/parking/service/EmailService.java` — Mailtrap client creation and message delivery.
- `src/main/java/com/geover/parking/service/ReservationNotificationService.java` — scheduled processing, reminder eligibility, content, and sent flags.
- `src/main/java/com/geover/parking/entity/Reservation.java` — `startReminderSent` and `endReminderSent` state.
- `src/main/java/com/geover/parking/repository/ReservationRepository.java` — queries for unsent reminders.
- `src/main/resources/application.properties` — Mailtrap and application email configuration.
- `pom.xml` — `io.mailtrap:mailtrap-java:1.11.1` dependency.

## Reminder types

### Reservation-start reminder

The start reminder is intended to be sent one hour before a confirmed reservation starts. It includes:

- the user's first name;
- parking-facility name;
- parking-spot label;
- reservation start and end times;
- current reservation price;
- a link to view the reservation.

The subject is `Reminder: Your parking reservation starts in 1 hour`.

### Reservation-end reminder

The end reminder is intended to be sent 30 minutes before a confirmed reservation ends. It includes:

- the user's first name;
- parking-facility name;
- parking-spot label;
- reservation end time;
- the facility's existing hourly price;
- a warning to retrieve the vehicle before the reservation ends;
- a link to view the reservation.

The subject is `Your parking reservation ends in 30 minutes`.

The message may warn that staying beyond the reserved period can result in additional charges according to the existing hourly price. It must not calculate or claim an exact additional charge because fee calculation and payment are outside this feature.

Both plain-text and HTML versions are sent. The HTML version uses Parkly branding and escapes dynamic values before inserting them into the message.

## Eligibility and timing

The scheduler runs every 60 seconds through Spring's `@Scheduled(fixedRate = 60_000)` method. Each run uses the configured application time zone (`Europe/Athens` by default).

The intended reminder times are:

```text
start reminder = reservation start time - 1 hour
end reminder   = reservation end time - 30 minutes
```

A reminder is considered only when:

- the reservation has the `Confirmed` status;
- the relevant sent flag is `false`;
- the reminder time has arrived;
- the reservation's start or end time has not already passed;
- the user has an address suitable for delivery.

Pending-payment, cancelled, expired, and failed reservations must not receive reminder emails. The reservation-processing code also updates reservation status transitions during the same scheduled task.

## Duplicate prevention and retries

Each reservation stores two independent boolean flags:

```text
startReminderSent
endReminderSent
```

Both flags start as `false`. The corresponding flag is set to `true` only after `EmailService.sendEmail(...)` returns successfully, and the reservation is then saved. If Mailtrap rejects the request or another exception occurs, the flag remains `false` and the failure is logged. A later scheduler run can retry the email.

This makes the process safe to repeat and prevents the same reminder type from being sent again after a successful send. The flag represents successful acceptance by the configured email provider; it does not prove that the recipient opened the message.

## Mailtrap configuration

The application uses Mailtrap's API client rather than Spring SMTP properties. Configuration is read from environment-backed properties:

| Property | Environment variable | Purpose | Default |
| --- | --- | --- | --- |
| `app.mailtrap.token` | `MAILTRAP_TOKEN` | Mailtrap API token | empty |
| `app.mailtrap.sandbox` | `MAILTRAP_SANDBOX` | Use a Mailtrap Sandbox inbox | `true` |
| `app.mailtrap.sandbox-id` | `MAILTRAP_SANDBOX_ID` | Sandbox inbox identifier | `0` |
| `app.mail.from` | `MAIL_FROM` | Sender address shown in messages | `no-reply@parking.local` |
| `app.time-zone` | — | Scheduler and email time zone | `Europe/Athens` |
| `frontend.url` | — | Base URL used for reservation links | `http://localhost:5173` |

When a token is missing, the service is created without a client. A send attempt then fails with `MAILTRAP_TOKEN must be configured before sending email`; this prevents silently reporting a reminder as sent.

When Sandbox mode is enabled, `MAILTRAP_SANDBOX_ID` must be a positive value. Otherwise application startup fails with `MAILTRAP_SANDBOX_ID must be configured for Sandbox mode`.

## Local setup

1. Create or open a Mailtrap account and create a Sandbox inbox.
2. Copy the inbox's API token and sandbox ID.
3. Set the variables in the shell or IDE run configuration. PowerShell example:

   ```powershell
   $env:MAILTRAP_TOKEN = "your-mailtrap-api-token"
   $env:MAILTRAP_SANDBOX = "true"
   $env:MAILTRAP_SANDBOX_ID = "123456"
   $env:MAIL_FROM = "no-reply@parking.local"
   ```

4. Start the backend and create or use a paid, confirmed reservation whose reminder time is close to the current Athens time.
5. Open the Mailtrap Sandbox inbox and inspect the captured message.

Never commit the token, place it in `application.properties`, or include it in screenshots, logs, test fixtures, or issue descriptions.

## Verification checklist

For a start reminder, verify that:

- the message appears in the configured Mailtrap Sandbox inbox;
- the recipient is the registered user's email;
- the subject identifies the one-hour start reminder;
- the plain-text and HTML versions contain the same reservation facts;
- the displayed reservation link points to the configured frontend;
- the `startReminderSent` flag becomes `true` after a successful send;
- a subsequent scheduler run does not send the same start reminder again.

For an end reminder, additionally verify that:

- the subject identifies the 30-minute end reminder;
- the message asks the user to retrieve the vehicle;
- it mentions possible additional charges without calculating an exact amount;
- `endReminderSent` is updated independently of `startReminderSent`.

To test failure and retry behavior, temporarily omit or invalidate `MAILTRAP_TOKEN`, allow a reminder attempt to fail, then restore the configuration and confirm that the relevant flag remains `false` until a later successful attempt.

## Troubleshooting

### No message appears in Mailtrap

Check that the backend is using the expected environment, `MAILTRAP_TOKEN` is present, Sandbox mode has the correct positive ID, and the reservation is still `Confirmed`. Review the backend log entries beginning with `Email service initialized`, `Email send requested`, and `Email send failed`.

### The service fails during startup

If Sandbox mode is `true`, set `MAILTRAP_SANDBOX_ID` to the inbox ID. Also confirm that the token and sender address are supplied to the same process that starts Spring Boot; setting variables in a different terminal does not update an already-running process.

### A reminder is not sent at the expected time

Check the configured time zone, reservation status, reservation timestamps, and the relevant sent flag. The scheduler evaluates once per minute and does not send a reminder after the reservation start or end time has already passed.

### A message is duplicated

Inspect whether multiple backend instances are running against the same database. The sent-flag workflow prevents duplicates within the normal single-instance process, but concurrent workers would require a database claim/lock strategy before production horizontal scaling.

## Production considerations

Mailtrap Sandbox is for development and QA. A production deployment should use the approved Mailtrap sending configuration or another transactional email provider, with production credentials stored in a secret manager or deployment secret store. The sender domain should be verified with the provider, and delivery, bounce, rate-limit, and provider-request failures should be monitored.

The current implementation logs recipient addresses and subjects to assist debugging. Production logging should follow the project's privacy policy and avoid exposing unnecessary personal data. Reminder processing should also be reviewed before running multiple application instances so that concurrent scheduler executions cannot claim the same unsent reminder.

## Scope boundaries

This feature does not provide:

- SMS or push notifications;
- vehicle exit detection;
- additional-fee calculation;
- payment collection for time beyond a reservation;
- delivery/open tracking;
- user-configurable reminder preferences.

