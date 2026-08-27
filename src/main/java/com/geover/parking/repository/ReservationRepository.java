package com.geover.parking.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.geover.parking.entity.Reservation;

public interface ReservationRepository extends JpaRepository<Reservation, Integer> {
}
