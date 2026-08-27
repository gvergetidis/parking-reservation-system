package com.geover.parking.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.geover.parking.entity.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Integer> {
}
