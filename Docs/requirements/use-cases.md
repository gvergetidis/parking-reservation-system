## Usecases overview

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

Detailed requirements and processing rules for UC-09 and UC-10 are documented in [Reservation Notification Design](notification-design.md).

## UC-01 Register

**Primary Actor:**  
Guest User

**Goal:**  
Create a user profile and define credentials for login.

**Preconditions:**
- None.

**Trigger:**  
User decides to create a profile.

**Main Success Scenario:**
1. User enters the required information, including full name, username, email, and password.
2. System validates the provided information.
3. System creates the user profile and stores it in the database.
4. System informs the user that registration was successful and asks the user to log in.

**Alternative Flows:**
- **A1. User already exists:**  
  System informs the user that an account with the provided email already exists and asks the user to log in or use the forgot-password option.
- **A2. Invalid or missing information:**  
  System informs the user which fields are invalid or missing and asks the user to correct them.

**Postconditions:**
- A user profile is stored in the database.
- The user can authenticate using the newly created credentials.




## UC-02 Login

**Primary Actor:**  
Registered User

**Goal:**  
Authenticate the user and grant access to the application's functionality.

**Preconditions:**
- User has a registered account.

**Trigger:**  
User decides to log in to the system.

**Main Success Scenario:**
1. User enters their username and password.
2. System validates the provided credentials.
3. System authenticates the user.
4. System grants the user access to the application's functionality.

**Alternative Flows:**
- **A1. Invalid credentials:**  
  System informs the user that the username or password is incorrect and asks the user to try again.
- **A2. Account does not exist:**  
  System informs the user that no account exists with the provided credentials and asks the user to register.
- **A3. Forgot password:**  
  User selects the forgot-password option and the system initiates the password recovery process.

**Postconditions:**
- User is authenticated.
- An authenticated session is established for the user.

## UC-03 Manage Vehicles

**Primary Actor:**  
Registered User

**Goal:**  
The user can manage their vehicles by adding, deleting, or modifying vehicle data.

**Preconditions:**
- User has a registered account.

**Trigger:**  
User decides to manage their vehicles.

**Main Success Scenario:**
1. User accesses the vehicle management functionality.
2. System displays the user's registered vehicles.
3. User selects an action: add, modify, or delete a vehicle.
4. If adding a vehicle, user enters the required vehicle information.
5. If modifying a vehicle, user updates the required vehicle information.
6. If deleting a vehicle, user confirms the deletion.
7. System validates the provided information, when applicable.
8. System saves the changes.
9. System displays the updated list of the user's vehicles.

**Alternative Flows:**
- **A1. Invalid vehicle information:**  
  System informs the user that the provided information is invalid and asks them to correct it.
- **A2. Vehicle already registered:**  
  System informs the user that the vehicle is already registered to their account.
- **A3. Vehicle not found:**  
  System informs the user that the selected vehicle could not be found.
- **A4. User cancels the operation:**  
  System cancels the requested operation without making any changes.

**Postconditions:**
- The user's vehicle information is updated according to the selected operation.
- The user's registered vehicles are stored in the database.

## UC-04 Search Parking by Area

**Actors:**  
Registered User

**Goal:**  
Find available parking facilities in a selected area.

**Preconditions:**
- User is authenticated.
- Parking facilities are registered in the system.

**Trigger:**  
User decides to search for a parking facility.

**Main Success Scenario:**
1. User selects an area from the available areas (e.g., Athens, Thessaloniki).
2. System retrieves the parking facilities located in the selected area.
3. System displays the parking facilities in the selected area.
4. System indicates the availability status of each parking facility.
5. User can select a parking facility to view its details.

**Alternative Flows:**
- **A1. No parking facilities found:**  
  System informs the user that there are no parking facilities available in the selected area.
- **A2. Parking facility is full:**  
  System displays the parking facility but indicates that it is currently full.

**Postconditions:**
- The user is shown the parking facilities available in the selected area and their current availability status.


## UC-05 Reserve Parking Space

**Primary Actor:**  
Registered User

**Secondary Actors:**  
Payment Service

**Goal:**  
Reserve an available parking space for a specified time interval and vehicle.

**Preconditions:**
- User is authenticated.
- User has at least one registered vehicle.
- Parking facility exists.

**Trigger:**  
User decides to make a parking reservation.

**Main Success Scenario:**
1. User selects a parking area.
2. System displays parking facilities in that area.
3. User selects a parking facility.
4. User specifies date and time interval.
5. System determines available parking spaces.
6. System displays available spaces.
7. User selects a parking space.
8. User selects the vehicle associated with the reservation.
9. User confirms the reservation.
10. System initiates the Make Payment use case.
11. Upon successful payment, System creates the reservation.
12. System displays the reservation confirmation.

**Alternative Flows:**
- **A1. No parking facilities found:** System informs the user that no parking facilities are available in the selected area.
- **A2. No parking spaces available:** System informs the user that no spaces are available for the selected date and time.
- **A3. Selected space becomes unavailable:** System informs the user that the selected space is no longer available and asks them to select another space (Concurrency issue).
- **A4. Invalid time interval:** System informs the user that the selected time interval is invalid.
- **A5. Payment fails:** System informs the user that the payment failed and the reservation is not confirmed.

**Postconditions:**
- A reservation exists.
- The reservation is associated with the user, vehicle, parking facility, and parking space.

## UC-06 Make Payment

**Actors:**  
Registered User, Payment Service

**Goal:**  
Complete the payment required for a parking reservation.

**Preconditions:**
- User is authenticated.
- User has selected an available parking space.
- A reservation is ready to be paid.

**Trigger:**  
User confirms the reservation and proceeds to payment.

**Main Success Scenario:**
1. System displays the payment details and the amount to be paid.
2. User enters the required payment information.
3. System sends the payment request to the Payment Service.
4. Payment Service validates and processes the payment.
5. Payment Service confirms that the payment was successful.
6. System records the payment.
7. System reports the successful payment to the reservation process.

**Alternative Flows:**
- **A1. Payment is rejected:**  
  Payment Service informs the system that the payment was unsuccessful. System informs the user that the payment failed and the reservation is not confirmed.
- **A2. Invalid payment information:**  
  System informs the user that the provided payment information is invalid and asks them to correct it.
- **A3. User cancels payment:**  
  System cancels the payment process and the reservation is not confirmed.

**Postconditions:**
- **Success:** A successful payment is recorded and the associated reservation is confirmed.
- **Failure:** No successful payment is recorded and the reservation is not confirmed.

## UC-07 View Reservations

**Actors:**  
Registered User

**Goal:**  
View the user's current and previous parking reservations.

**Preconditions:**
- User is authenticated.

**Trigger:**  
User decides to view their reservations.

**Main Success Scenario:**
1. User accesses the reservations functionality.
2. System retrieves the user's reservations.
3. System displays the user's reservations.
4. User selects a reservation to view its details.
5. System displays the selected reservation's details.

**Alternative Flows:**
- **A1. No reservations found:**  
  System informs the user that they have no reservations.

**Postconditions:**
- The user's reservations and selected reservation details are displayed.


## UC-08 Cancel Reservation

**Actors:**  
Registered User

**Goal:**  
Cancel an existing parking reservation.

**Preconditions:**
- User is authenticated.
- User has an existing reservation in the `CONFIRMED` state.
- The reservation has been paid successfully.
- The reservation has not yet become `ACTIVE`.

**Trigger:**  
User decides to cancel a reservation.

**Main Success Scenario:**
1. User accesses their reservations.
2. User selects the reservation they want to cancel.
3. System displays the reservation details.
4. User selects the cancellation option.
5. System asks the user to confirm the cancellation.
6. User confirms the cancellation.
7. User specifies the card to which the refund should be issued.
8. System verifies that the reservation is still in the `CONFIRMED` state.
9. System cancels the reservation.
10. System automatically refunds the full price paid to the specified card.
11. System updates the availability of the parking space.
12. System informs the user that the reservation was successfully cancelled and the refund was initiated.

**Alternative Flows:**
- **A1. Reservation cannot be cancelled:**  
  System informs the user that only `CONFIRMED` reservations can be cancelled.
- **A2. User cancels the operation:**  
  System returns to the reservation details without making any changes.
- **A3. Reservation not found:**  
  System informs the user that the selected reservation could not be found.

**Postconditions:**
- The reservation is cancelled.
- The full price paid is automatically refunded to the specified card.
- The parking space becomes available for other reservations, where applicable.


## UC-09 Receive Reservation Reminder

**Actors:**  
Registered User, Notification Service

**Goal:**  
Notify the user about an upcoming parking reservation.

**Preconditions:**
- User has a confirmed reservation.
- The reservation has a scheduled start time.
- The user's contact information is available for notification.

**Trigger:**  
One hour before the scheduled start of the reservation.

**Main Success Scenario:**
1. System detects that the reservation is one hour from its start time.
2. System prepares a reservation reminder containing the relevant reservation details.
3. System sends the reminder through the Notification Service.
4. Notification Service delivers the notification to the user.

**Alternative Flows:**
- **A1. Notification cannot be delivered:**  
  Notification Service reports the delivery failure to the system.

**Postconditions:**
- The system has attempted to notify the user about the upcoming reservation.

## UC-10 Receive Expiration Warning

**Actors:**  
Registered User, Notification Service

**Goal:**  
Warn the user that their parking reservation is approaching its end time and that additional charges may apply if the vehicle is not removed.

**Preconditions:**
- User has an active reservation.
- The reservation has a scheduled end time.
- The user's contact information is available for notification.

**Trigger:**  
The reservation approaches its scheduled end time.

**Main Success Scenario:**
1. System detects that the reservation is approaching its end time.
2. System prepares a warning containing the reservation details.
3. System informs the user that the parking period is ending.
4. System informs the user that additional charges may apply if the vehicle is not removed.
5. System sends the warning through the Notification Service.
6. Notification Service delivers the notification to the user.

**Alternative Flows:**
- **A1. Notification cannot be delivered:**  
  Notification Service reports the delivery failure to the system.

**Postconditions:**
- The system has attempted to warn the user about the approaching reservation expiration.

## UC-11 Manage Parking Facilities

**Actors:**  
System Administrator

**Goal:**  
Manage the parking facilities available through the system.

**Preconditions:**
- Administrator is authenticated.

**Trigger:**  
Administrator decides to manage the parking facilities.

**Main Success Scenario:**
1. Administrator accesses the parking facility management functionality.
2. System displays the registered parking facilities.
3. Administrator selects an action to add, modify, or remove a parking facility.
4. If adding a parking facility, administrator enters the required information (name, area, contact information, operating hours, capacity).
5. If modifying a parking facility, administrator updates the required information.
6. If removing a parking facility, administrator confirms the removal.
7. System validates the provided information, when applicable.
8. System saves the changes.
9. System displays the updated list of parking facilities.

**Alternative Flows:**
- **A1. Invalid parking information:**  
  System informs the administrator that the provided information is invalid and asks them to correct it.
- **A2. Parking facility already exists:**  
  System informs the administrator that the parking facility is already registered.
- **A3. Parking facility not found:**  
  System informs the administrator that the selected parking facility could not be found.
- **A4. Administrator cancels the operation:**  
  System cancels the requested operation without making any changes.

**Postconditions:**
- The parking facilities stored in the system are updated according to the administrator's operation.


# Open Issues
- What is the exact duration before reservation expiration when the warning is sent? [UC-10](#uc-10-receive-expiration-warning)
- How is the additional charge calculated, if applicable? [UC-10](#uc-10-receive-expiration-warning)
- What happens if two users attempt to reserve the same parking space simultaneously? [UC-05](#uc-05-reserve-parking-space)
- What notification delivery mechanism will be used? [UC-09](#uc-09-receive-reservation-reminder), [UC-10](#uc-10-receive-expiration-warning)
- What does "full parking facility" mean?
  Should availability be based on current occupancy, availability during the selected time interval, a percentage, or another representation? [UC-04](#uc-04-search-parking-by-area)
- What happens if a user does not remove the vehicle after the reservation ends? [UC-10](#uc-10-receive-expiration-warning)
- What happens if payment succeeds but reservation creation fails? [UC-05](#uc-05-reserve-parking-space), [UC-06](#uc-06-make-payment)
