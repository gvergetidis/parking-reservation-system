package com.geover.parking.entity;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDateTime;

import org.junit.jupiter.api.Test;

public class ReservationTest {
    @Test
    void createReservationWithIllegalDates() {
        LocalDateTime startDateTime = LocalDateTime.of(2026, 8, 27, 10, 0);
        LocalDateTime endDateTime = LocalDateTime.of(2026, 8, 27, 9, 0);

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> new Reservation(startDateTime, endDateTime, null, null, null));

        assertEquals("End must be after start", exception.getMessage());
    }

}
