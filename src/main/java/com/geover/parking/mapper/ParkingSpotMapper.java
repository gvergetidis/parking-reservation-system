package com.geover.parking.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.geover.parking.dto.ParkingSpotRequest;
import com.geover.parking.dto.ParkingSpotResponse;
import com.geover.parking.entity.ParkingSpot;

@Mapper(componentModel = "spring")
public interface ParkingSpotMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "parkingFacility", ignore = true)
    ParkingSpot toEntity(ParkingSpotRequest request);

    ParkingSpotResponse toResponse(ParkingSpot parkingSpot);
}