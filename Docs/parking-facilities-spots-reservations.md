# Parking Facilities, Spots, and Reservations

Reference for availability, booking, and administrator workflows.

## Core concepts

- **Facility:** The complete parking area shown on the map.
- **Spot:** An individual parking space inside a facility.
- **Reservation:** A time-based booking or temporary hold for a spot.

Availability should be calculated from the actual spots and reservations rather than from a manually entered capacity:

```text
available_spots = usable_spots - occupied_spots - active_reservations
```

## Facility availability on the map

Show each facility with its available count, price, opening hours, and relevant features. Use clear status levels:

- Green: plenty of spaces
- Orange: limited availability
- Red or gray: full

A facility is full when it has no spots available for the user's requested date and time. Availability must be calculated for the selected time range, not only for the current moment.

## Spot selection

Support two booking modes:

1. **Any available spot:** The system assigns a suitable spot automatically.
2. **Specific spot:** The user chooses a spot from a list or layout.

This preserves a simple booking experience while supporting users who need a particular location, EV charger, accessible spot, larger space, or proximity to an entrance.

During registration, show available spots as selectable and unavailable spots as disabled. Disabled spots can remain visible to explain the layout, but must not be selectable.

## Reservation protection

When a user selects a spot, create a temporary hold for approximately 5–10 minutes. Confirm the reservation after the user completes the booking or payment, and release the hold when it expires or the user abandons checkout.

The backend must check availability again at submission time and prevent overlapping reservations for the same spot. Frontend checks alone are not sufficient.

Recommended reservation states:

```text
HELD, PENDING_PAYMENT, CONFIRMED, ACTIVE, COMPLETED,
CANCELLED, EXPIRED, NO_SHOW
```

Reservations should be time-based. A spot can be reserved from 09:00–10:00 and available again from 10:00–12:00.

Initially, a confirmed reservation can represent unavailable capacity. Later, physical occupancy can be tracked separately using check-in, staff updates, or sensors.

## Spot types and statuses

Useful spot types include:

- Standard
- Accessible
- EV charging
- Compact
- Large vehicle
- Motorcycle
- Staff-only

Useful operational statuses include:

- Available
- Disabled
- Maintenance
- Staff-only
- Permanently inactive

Eligibility rules should prevent users from booking restricted spots incorrectly.

## Admin facility creation

Use a staged creation flow:

1. Enter basic information: name, address, map location, description, opening hours, contact details, pricing, and images.
2. Configure facility rules: spot capacity, numbering format, spot types, reservation mode, and operating rules.
3. Create spots manually, automatically, or through CSV import.
4. Review warnings and publish, or save as a draft.

The facility should not be published with zero usable spots unless it is intentionally informational only.

## Admin spot creation

Provide automatic row-based generation for common facilities. For example:

```text
Rows: A-D
Spots per row: 20
Format: A-01, A-02, ... D-20
```

The administrator should then be able to edit individual spots, assign types, disable spots, and bulk-update or import spots. Useful management features include search, filters, CSV import/export, and visibility of current or future reservations.

Do not delete a spot with historical reservations. Mark it inactive so historical data remains valid. Prevent duplicate codes and prevent removal or type changes that would invalidate an active reservation.

## Layout recommendation

A layout is useful but should be optional during the first version of facility setup.

Recommended progression:

1. **MVP:** Spot list with manual creation and automatic row generation.
2. **Next step:** Simple grid layout using rows and columns.
3. **Later:** Full visual editor with roads, walls, entrances, exits, elevators, ramps, and draggable spots.

A simple grid provides useful context without the complexity of a full drawing editor. Store business data separately from visual layout data:

```text
Spot: id, facility_id, code, type, status
Layout data: row, column, x_position, y_position, rotation
```

The extra position fields allow a future visual editor without redesigning the spot model.

## Recommended first implementation

- Store individual spots for every facility.
- Calculate availability from spots, holds, and reservations.
- Show availability on the facility map.
- Offer both automatic assignment and specific-spot selection.
- Show unavailable spots as disabled.
- Add server-side conflict protection and temporary holds.
- Support spot types and maintenance status.
- Begin with a list or simple grid, then add a full layout editor only if facilities need it.
