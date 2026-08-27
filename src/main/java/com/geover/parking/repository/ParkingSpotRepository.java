package com.geover.parking.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.geover.parking.entity.ParkingSpot;

public interface ParkingSpotRepository extends JpaRepository<ParkingSpot, Integer> {
}
