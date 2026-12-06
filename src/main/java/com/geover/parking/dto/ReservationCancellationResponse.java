package com.geover.parking.dto;

import java.math.BigDecimal;

public record ReservationCancellationResponse(
        Integer reservationId,
        String reservationStatus,
        String paymentStatus,
        BigDecimal refundAmount
) {
}
