package com.geover.parking.service;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

import org.springframework.stereotype.Service;

import com.geover.parking.dto.ParkingFacilityRequest;
import com.geover.parking.dto.ParkingFacilityResponse;
import com.geover.parking.dto.ParkingSpotRequest;
import com.geover.parking.entity.Area;
import com.geover.parking.entity.ParkingFacility;
import com.geover.parking.entity.ParkingSpot;
import com.geover.parking.mapper.ParkingFacilityMapper;
import com.geover.parking.repository.AreaRepository;
import com.geover.parking.repository.ParkingFacilityRepository;
import com.geover.parking.repository.ParkingSpotRepository;

import jakarta.transaction.Transactional;

@Service
public class ParkingFacilityService {
    private final ParkingFacilityRepository parkingFacilityRepository;
    private final ParkingFacilityMapper parkingFacilityMapper;
    private final AreaRepository areaRepository;
    private final ParkingSpotRepository parkingSpotRepository;

    public ParkingFacilityService(ParkingFacilityRepository parkingFacilityRepository,
            ParkingFacilityMapper parkingFacilityMapper, AreaRepository areaRepository, ParkingSpotRepository parkingSpotRepository) {
        this.parkingFacilityRepository = parkingFacilityRepository;
        this.parkingFacilityMapper = parkingFacilityMapper;
        this.areaRepository = areaRepository;
        this.parkingSpotRepository = parkingSpotRepository;
    }

    @Transactional
    public ParkingFacility createParkingFacility(ParkingFacilityRequest request) {
        ParkingFacility parkingFacility = parkingFacilityMapper.toEntity(request);
        //check if area exists
        Area area = areaRepository.findById(request.getAreaId()).orElseThrow(
            () -> new IllegalArgumentException("Invalid area ID"));
        parkingFacility.setArea(area);

        
        if (request.getParkingSpots() != null) {
            for (ParkingSpotRequest spotRequest : request.getParkingSpots()) {
                parkingFacility.addParkingSpot(new ParkingSpot(
                        spotRequest.getFloor(), spotRequest.getRow(), spotRequest.getSpot(), parkingFacility));
            }
        }

        return parkingFacilityRepository.save(parkingFacility);
    }

	public List<ParkingFacility> getAllParkingFacilities() {
        return parkingFacilityRepository.findAll().stream()
                .toList();
    }

    public List<ParkingSpot> getAvailableParkingSpots(Integer parkingFacilityId, java.time.LocalDateTime startTime, java.time.LocalDateTime endTime) {
        ParkingFacility parkingFacility = parkingFacilityRepository.findById(parkingFacilityId)
                .orElseThrow(() -> new IllegalArgumentException("Invalid parking facility ID"));
        List<ParkingSpot> availableSpots = new ArrayList<>();
        for (ParkingSpot spot : parkingFacility.getParkingSpots()) {
            boolean isOccupied = parkingSpotRepository.isParkingSpotUnavailable(
                    spot.getId(), startTime, endTime, java.time.LocalDateTime.now());
            if (!isOccupied) {
                availableSpots.add(spot);
            }
        }
        return availableSpots;
    }
}
