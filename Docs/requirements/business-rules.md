# Business Rules

## BR-01 At Least One Registered Vehicle to Reserve

A user must have at least one registered vehicle before making a reservation.

## BR-02 Valid Reservation Time Interval

A reservation must have a valid date and time interval, where the arrival time is earlier than the departure time.

## BR-03 Minimum Reservation Duration

A reservation must have a minimum duration of one hour. The difference between the reservation start time and end time must be greater than or equal to 60 minutes.

## BR-04 Payment Before Reservation Confirmation

Payment must be successfully completed before the reservation is confirmed and saved.

## BR-05 No Overlapping Reservations

A parking space cannot have two reservations with overlapping time intervals.

## BR-06 Vehicle Ownership

A reservation can only be associated with a vehicle registered to the user making the reservation.

## BR-07 Reservation Ownership

A user can only view or cancel reservations associated with their own account.

## BR-08 Parking Space Availability

A parking space is available for a requested time interval only if it has no conflicting reservation during that interval.

## BR-09 Reservation Time Zone

Reservation start and end times are interpreted in the local time zone of the parking facility. Notifications and reservation details must display the facility's local date and time.

## BR-10 Reservation Cancellation Window

A user may cancel a reservation at any time after it has been confirmed and before it becomes active. Therefore, cancellation is allowed only when the reservation status is `CONFIRMED`.

Cancellation is not allowed for reservations in any other state, including `HELD`, `PENDING_PAYMENT`, `ACTIVE`, `COMPLETED`, `CANCELLED`, `EXPIRED`, or `NO_SHOW`.

## BR-11 Automatic Refund on Cancellation

Cancelling a confirmed reservation automatically triggers a refund of the full price paid to the payment card specified for the refund. The reservation must be marked as cancelled and the payment refund must be recorded as part of the cancellation process.
