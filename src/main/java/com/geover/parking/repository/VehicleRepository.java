package com.geover.parking.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.geover.parking.entity.Vehicle;

public interface VehicleRepository extends JpaRepository<Vehicle, Integer> {
}
