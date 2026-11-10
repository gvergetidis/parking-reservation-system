package com.geover.parking.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.geover.parking.dto.ParkingFacilityRequest;
import com.geover.parking.dto.ParkingFacilityResponse;
import com.geover.parking.entity.ParkingFacility;
import com.geover.parking.mapper.ParkingFacilityMapper;
import com.geover.parking.service.ParkingFacilityService;

import jakarta.validation.Valid;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/ParkingFacility")
public class ParkingFacilityController {
    private final ParkingFacilityService parkingFacilityService;
    private final ParkingFacilityMapper parkingFacilityMapper;
    
    public ParkingFacilityController(ParkingFacilityService parkingFacilityService, ParkingFacilityMapper parkingFacilityMapper) {
        this.parkingFacilityService = parkingFacilityService;
        this.parkingFacilityMapper = parkingFacilityMapper;
    }
    
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ParkingFacilityResponse postParkingFacility(@Valid @RequestBody ParkingFacilityRequest request) {
        ParkingFacility savedParkingFacility = parkingFacilityService.createParkingFacility(request);
        return parkingFacilityMapper.toResponse(savedParkingFacility);
    }
    
    @GetMapping
    public List<ParkingFacilityResponse> getParkingFacilities() {
        return parkingFacilityService.getAllParkingFacilities()
                .stream()
                .map(parkingFacilityMapper::toResponse)
                .collect(Collectors.toList());
    }
}

