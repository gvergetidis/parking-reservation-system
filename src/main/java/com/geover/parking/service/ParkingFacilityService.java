// package com.geover.parking.service;

// import java.util.Collection;
// import java.util.List;

// import org.springframework.stereotype.Service;

// import com.geover.parking.dto.ParkingFacilityRequest;
// import com.geover.parking.dto.ParkingFacilityResponse;
// import com.geover.parking.entity.Area;
// import com.geover.parking.entity.ParkingFacility;
// import com.geover.parking.mapper.ParkingFacilityMapper;
// import com.geover.parking.repository.AreaRepository;
// import com.geover.parking.repository.ParkingFacilityRepository;

// @Service
// public class ParkingFacilityService {
//     private final ParkingFacilityRepository parkingFacilityRepository;
//     private final ParkingFacilityMapper parkingFacilityMapper;
//     private final AreaRepository areaRepository;
    
//     public ParkingFacilityService(ParkingFacilityRepository parkingFacilityRepository,
//             ParkingFacilityMapper parkingFacilityMapper, AreaRepository areaRepository) {
//         this.parkingFacilityRepository = parkingFacilityRepository;
//         this.parkingFacilityMapper = parkingFacilityMapper;
//         this.areaRepository = areaRepository;
//     }

//     public ParkingFacility createParkingFacility(ParkingFacilityRequest request) {
//         ParkingFacility parkingFacility = parkingFacilityMapper.toEntity(request);
//         //check if area exists
//         Area area = areaRepository.findById(request.getAreaId()).orElseThrow(
//             () -> new IllegalArgumentException("Invalid area ID"));
//         parkingFacility.setArea(area);
//         return parkingFacilityRepository.save(parkingFacility);
//     }

// 	public List<ParkingFacility> getAllParkingFacilities() {
//         return parkingFacilityRepository.findAll().stream()
//                 .toList();
//     }
// }
