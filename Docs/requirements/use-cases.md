##Usecases overview

| Id | Name | Actor(s) |
|---|---|---|
| [UC-01](#uc-01-register) | Register | Guest User |
| [UC-02](#uc-02-login) | Login | Registered User |
| [UC-03](#uc-03-manage-vehicles) | Manage Vehicles | Registered User |
| [UC-04](#uc-04-search-parking-by-area) | Search Parking by Area | Registered User |
| [UC-05](#uc-05-reserve-parking-space) | Reserve Parking Space | Registered User, Payment Service |
| [UC-06](#uc-06-make-payment) | Make Payment | Registered User, Payment Service |
| [UC-07](#uc-07-view-reservations) | View Reservations | Registered User |
| [UC-08](#uc-08-cancel-reservation) | Cancel Reservation | Registered User |
| [UC-09](#uc-09-receive-reservation-reminder) | Receive Reservation Reminder | Registered User, Notification Service |
| [UC-10](#uc-10-receive-expiration-warning) | Receive Expiration Warning | Registered User, Notification Service |
| [UC-11](#uc-11-manage-parking-facilities) | Manage Parking Facilities | System Administrator |
## UC-01 Register

**Actors:** Guest User

## UC-02 Login

**Actors:** Registered User

## UC-03 Manage Vehicles

**Actors:** Registered User

## UC-04 Search Parking by Area

**Actors:** Registered User

## UC-05 Reserve Parking Space
Primary Actor: Registered User
Secondary Actors: Payment Service
Goal: Reserve an available parking spot for a specified time interval and vehicle. for a registered user
Preconditions:
    - User is authenticated.
    - User has at least one registered vehicle.
    - Parking facility exists.

Trigger:
    User decides to make a parking reservation.
Main Success Scenario:
    ...
Alternative Flows:
    A1. No parking facilities found.
    ...
Postconditions:
    - A reservation exists.
    ...

    
## UC-06 Make Payment

**Actors:** Registered User, Payment Service

## UC-07 View Reservations

**Actors:** Registered User

## UC-08 Cancel Reservation

**Actors:** Registered User

## UC-09 Receive Reservation Reminder

**Actors:** Registered User, Notification Service

## UC-10 Receive Expiration Warning

**Actors:** Registered User, Notification Service

## UC-11 Manage Parking Facilities

**Actors:** System Administrator