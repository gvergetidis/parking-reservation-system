package com.geover.parking.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.geover.parking.entity.RegistredUser;
import com.geover.parking.entity.Vehicle;

public interface VehicleRepository extends JpaRepository<Vehicle, Integer> {
    List<Vehicle> findAllByRegistredUser(RegistredUser user);
}
