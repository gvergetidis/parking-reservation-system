package com.geover.parking.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.geover.parking.entity.RegistredUser;
import com.geover.parking.entity.Reservation;
import com.geover.parking.entity.Vehicle;

public interface ReservationRepository extends JpaRepository<Reservation, Integer> {
    List<Reservation> findAllByRegistredUser(RegistredUser user);
}
