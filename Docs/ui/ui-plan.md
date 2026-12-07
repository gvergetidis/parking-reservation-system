# Parking Reservation System — UI Plan

## 1. Recommended frontend structure

The current UI is a plain static frontend served by Spring Boot. Keep the first version simple and build it with HTML, CSS, and JavaScript:

```text
src/main/resources/static/
├── index.html              # Entry point / redirect to the appropriate home screen
├── style.css               # Shared design system and responsive layout
├── app.js                  # Shared API client, auth state, and app bootstrap
├── pages/                  # Page-level HTML, if the UI remains multi-page
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── parking-search.html
│   ├── reservation.html
│   ├── reservations.html
│   ├── vehicles.html
│   └── admin-facilities.html
├── js/
│   ├── api.js              # fetch helpers and endpoint functions
│   ├── auth.js             # token/session handling and route protection
│   ├── components.js       # reusable header, cards, alerts, modals
│   └── validators.js       # client-side form validation
└── assets/
    └── ...                 # logos, icons, and images
```

For the current stage, it is also acceptable to keep the page markup in `index.html` and use sections that JavaScript shows or hides. Split into separate pages once the screen flows are stable.

## 2. Screen inventory

### Public screens

1. **Login**
   - Username and password
   - Login action
   - Link to registration
   - Forgot-password placeholder until that backend flow exists

2. **Register**
   - First name, last name, email, username, password, confirm password
   - Validation and success message
   - Link back to login

### Registered-user screens

3. **Dashboard / Home**
   - Search parking call-to-action
   - Upcoming reservation summary
   - Recent reservations
   - Registered vehicle count
   - Notifications or warnings

4. **Search parking**
   - Area selector
   - Date and time interval
   - Facility cards showing name, address/contact, availability, and price if added later
   - Empty state when no facilities are found

5. **Facility details / Select parking space**
   - Facility information
   - Parking-space availability for the selected interval
   - Space selection
   - Continue to reservation review

6. **Reservation review and payment**
   - Facility, space, vehicle, start/end time
   - Vehicle selector
   - Total amount
   - Payment form or payment-service handoff
   - Confirm, cancel, and payment-error states

7. **Reservation confirmation**
   - Confirmation status and reservation ID
   - Full reservation summary
   - Add-to-calendar / return-to-dashboard actions (can be placeholders initially)

8. **My reservations**
   - Upcoming, active, completed, and cancelled filters
   - Reservation cards/table
   - Details action
   - Cancel action only when allowed

9. **Reservation details**
   - Facility, space, vehicle, dates, payment status, and reservation status
   - Cancellation action only while the reservation status is `CONFIRMED`
   - Cancellation confirmation modal showing the full refund amount
   - Card selection for the automatic refund
   - Clear error state if the reservation is no longer `CONFIRMED`

10. **My vehicles**
    - List of the user’s vehicles
    - Add, edit, and delete actions
    - Empty state explaining that at least one vehicle is required to reserve

### Administrator screens

11. **Facility management**
    - Facility list with search/filter
    - Add, edit, and delete facility actions
    - Area, contact information, capacity, operating hours, and parking-space management

## 3. Primary user flow

```text
Login/Register
      ↓
Dashboard
      ↓
Search area + date/time
      ↓
Choose facility
      ↓
Choose available space + vehicle
      ↓
Review + payment
      ↓
Confirmation
      ↓
My reservations → Details → Cancel, when allowed
```

## 4. Implementation order

Build the UI in vertical slices so each slice can be previewed and connected to the API:

1. Define colors, typography, spacing, buttons, inputs, cards, alerts, loading, and empty states in `style.css`.
2. Build Login and Register using the existing authentication endpoints.
3. Build the shared authenticated layout: header, navigation, logout, and responsive mobile menu.
4. Build Dashboard and My Vehicles.
5. Build Search Parking and facility/space selection with realistic mock data first.
6. Build the reservation review, payment, confirmation, and error states.
7. Connect My Reservations and cancellation rules.
8. Build the administrator facility-management screens.
9. Replace mock data with API calls and test loading, empty, validation, unauthorized, and server-error states.

## 5. UI decisions to settle before polishing

- Is the first release desktop-first, mobile-first, or equally responsive?
- What are the facility fields: address, capacity, opening hours, and price are mentioned by the requirements but are not all represented in the current DTOs.
- Which payment provider and payment fields will be used? Do not store raw card details in this application.
- What is the cancellation/refund policy?
- How should availability be displayed: number of spaces, percentage, or Available/Full?
- Which notification channel will be used for reminders and expiration warnings?

## 6. Relationship to the existing files

- `src/main/resources/static/index.html` is currently an API tester; it should become the app shell or be replaced by the login/dashboard entry point.
- `src/main/resources/static/app.js` currently contains endpoint test code; move reusable request logic into `static/js/api.js` and page behavior into page-specific scripts.
- `src/main/resources/static/style.css` is the correct place for the shared visual system.
- `docs/requirements/use-cases.md` is the source of truth for user journeys.
- `docs/requirements/business-rules.md` is the source of truth for validation and error states.
- `docs/openapi.yaml` should be checked before wiring each screen to confirm the exact request and response shapes.
