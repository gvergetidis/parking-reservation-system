package com.geover.parking.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.geover.parking.entity.Payment;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Integer> {
    Optional<Payment> findByPaymentSessionId(String paymentSessionId);

    Optional<Payment> findByPaymentIntentId(String paymentIntentId);

    Optional<Payment> findByReservationId(Integer reservationId);
}
