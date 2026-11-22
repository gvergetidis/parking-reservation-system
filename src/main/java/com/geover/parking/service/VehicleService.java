package com.geover.parking.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.geover.parking.dto.VehicleRequest;
import com.geover.parking.entity.RegistredUser;
import com.geover.parking.entity.Vehicle;
import com.geover.parking.mapper.VehicleMapper;
import com.geover.parking.repository.RegistredUserRepository;
import com.geover.parking.repository.VehicleRepository;

@Service
public class VehicleService {

    private final VehicleRepository vehicleRepository;
    private final RegistredUserRepository registredUserRepository;
    private final VehicleMapper vehicleMapper;

    public VehicleService(VehicleRepository vehicleRepository,
            RegistredUserRepository registredUserRepository,
            VehicleMapper vehicleMapper) {
        this.vehicleRepository = vehicleRepository;
        this.registredUserRepository = registredUserRepository;
        this.vehicleMapper = vehicleMapper;
    }

    public Vehicle createVehicle(VehicleRequest request, String username) {
        Vehicle vehicle = vehicleMapper.toEntity(request);
        vehicle.setRegistredUser(registredUserRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Registered user not found for username: " + username)));
        return vehicleRepository.save(vehicle);
    }

    public List<Vehicle> getAllVehicles(String username) {
        RegistredUser user = registredUserRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("Registered user not found for username: " + username));
        return vehicleRepository.findAllByRegistredUser(user);
    }
}
