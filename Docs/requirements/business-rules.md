# Business Rules

## BR-01 At Least One Registered Vehicle to Reserve

A user must have at least one registered vehicle before making a reservation.

## BR-02 Valid Reservation Time Interval

A reservation must have a valid date and time interval, where the arrival time is earlier than the departure time.

## BR-03 Payment Before Reservation Confirmation

Payment must be successfully completed before the reservation is confirmed and saved.

## BR-04 No Overlapping Reservations

A parking space cannot have two reservations with overlapping time intervals.

## BR-05 Vehicle Ownership

A reservation can only be associated with a vehicle registered to the user making the reservation.

## BR-06 Reservation Ownership

A user can only view or cancel reservations associated with their own account.

## BR-07 Parking Space Availability

A parking space is available for a requested time interval only if it has no conflicting reservation during that interval.