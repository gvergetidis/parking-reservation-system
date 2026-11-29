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
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import java.nio.file.Files;
import java.io.IOException;
import com.geover.parking.service.FacilityImageService;


@RestController
@RequestMapping("/ParkingFacility")
public class ParkingFacilityController {
    private final ParkingFacilityService parkingFacilityService;
    private final ParkingFacilityMapper parkingFacilityMapper;
    private final ParkingSpotMapper parkingSpotMapper;
    private final FacilityImageService facilityImageService;
    
    public ParkingFacilityController(ParkingFacilityService parkingFacilityService, ParkingFacilityMapper parkingFacilityMapper, ParkingSpotMapper parkingSpotMapper, FacilityImageService facilityImageService) {
        this.parkingFacilityService = parkingFacilityService;
        this.parkingFacilityMapper = parkingFacilityMapper;
        this.parkingSpotMapper = parkingSpotMapper;
        this.facilityImageService = facilityImageService;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{facilityId}/image")
    public ParkingFacilityResponse uploadImage(@PathVariable Integer facilityId, @RequestParam("image") MultipartFile image) throws IOException {
        return parkingFacilityMapper.toResponse(facilityImageService.saveImage(facilityId, image));
    }

    @GetMapping("/images/{filename:.+}")
    public ResponseEntity<Resource> getImage(@PathVariable String filename) throws IOException {
        Resource image = facilityImageService.load(filename);
        String contentType = Files.probeContentType(image.getFile().toPath());
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(contentType == null ? MediaType.APPLICATION_OCTET_STREAM_VALUE : contentType)).body(image);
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

