package com.geover.parking.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.geover.parking.entity.Payment;
import com.geover.parking.entity.PaymentStatus;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Integer> {
    Optional<Payment> findByPaymentSessionId(String paymentSessionId);

    Optional<Payment> findByPaymentIntentId(String paymentIntentId);

    List<Payment> findAllByReservationIdOrderByIdDesc(Integer reservationId);

    Optional<Payment> findFirstByReservationIdAndStatusOrderByIdDesc(Integer reservationId, PaymentStatus status);
}
