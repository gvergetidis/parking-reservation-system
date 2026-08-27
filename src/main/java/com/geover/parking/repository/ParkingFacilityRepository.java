package com.geover.parking.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.geover.parking.entity.ParkingFacility;

public interface ParkingFacilityRepository extends JpaRepository<ParkingFacility, Integer> {
}
