ALTER TABLE reservations
DROP CONSTRAINT IF EXISTS reservations_reservation_status_check;

-- Completed was ordinal 6 before Overdue was removed; preserve existing rows.
UPDATE reservations
SET reservation_status = 5
WHERE reservation_status = 6;

ALTER TABLE reservations
ADD CONSTRAINT reservations_reservation_status_check
CHECK (reservation_status IN (0, 1, 2, 3, 4, 5));
