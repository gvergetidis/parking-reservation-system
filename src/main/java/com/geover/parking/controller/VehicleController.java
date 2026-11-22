package com.geover.parking.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.core.Authentication;

import com.geover.parking.dto.VehicleRequest;
import com.geover.parking.dto.VehicleResponse;
import com.geover.parking.entity.Vehicle;
import com.geover.parking.mapper.VehicleMapper;
import com.geover.parking.service.VehicleService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/vehicles")
public class VehicleController {

    private final VehicleService vehicleService;
    private final VehicleMapper vehicleMapper;

    public VehicleController(VehicleService vehicleService, VehicleMapper vehicleMapper) {
        this.vehicleService = vehicleService;
        this.vehicleMapper = vehicleMapper;
    }

    @PostMapping
    public VehicleResponse postVehicle(@Valid @RequestBody VehicleRequest request,
            Authentication authentication) {
        Vehicle savedVehicle = vehicleService.createVehicle(request, authentication.getName());
        return vehicleMapper.toResponse(savedVehicle);
    }

    @GetMapping
    public List<VehicleResponse> getVehicles(Authentication authentication) {
        return vehicleService.getAllVehicles(authentication.getName()).stream()
                .map(vehicleMapper::toResponse)
                .toList();
    }
}
