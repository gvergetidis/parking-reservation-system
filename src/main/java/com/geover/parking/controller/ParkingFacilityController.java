package com.geover.parking.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.geover.parking.dto.ParkingFacilityRequest;
import com.geover.parking.dto.ParkingFacilityResponse;
import com.geover.parking.dto.ParkingSpotResponse;
import com.geover.parking.entity.ParkingFacility;
import com.geover.parking.mapper.ParkingFacilityMapper;
import com.geover.parking.mapper.ParkingSpotMapper;
import com.geover.parking.service.ParkingFacilityService;

import jakarta.validation.Valid;

import java.time.LocalDateTime;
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
    private final ParkingSpotMapper parkingSpotMapper;
    
    public ParkingFacilityController(ParkingFacilityService parkingFacilityService, ParkingFacilityMapper parkingFacilityMapper, ParkingSpotMapper parkingSpotMapper) {
        this.parkingFacilityService = parkingFacilityService;
        this.parkingFacilityMapper = parkingFacilityMapper;
        this.parkingSpotMapper = parkingSpotMapper;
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

    @GetMapping("/available-spots")
    public List<ParkingSpotResponse> getAvailableParkingSpots(@RequestParam Integer parkingFacilityId, @RequestParam String startTime, @RequestParam String endTime) {
        LocalDateTime start = LocalDateTime.parse(startTime);
        LocalDateTime end = LocalDateTime.parse(endTime);
        return parkingFacilityService.getAvailableParkingSpots(parkingFacilityId, start, end)
                .stream()
                .map(parkingSpotMapper::toResponse)
                .collect(Collectors.toList());


    }
}

