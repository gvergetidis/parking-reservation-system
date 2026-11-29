package com.geover.parking.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import com.geover.parking.dto.ParkingFacilityRequest;
import com.geover.parking.dto.ParkingFacilityResponse;
import com.geover.parking.entity.ParkingFacility;

@Mapper(
    componentModel = "spring",
    unmappedTargetPolicy = ReportingPolicy.ERROR,
    uses = ParkingSpotMapper.class
)
public interface ParkingFacilityMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "parkingSpots", ignore = true)
    @Mapping(target = "contactInfo.email", source = "email")
    @Mapping(target = "contactInfo.telephone", source = "telephone")
    @Mapping(target = "area", ignore = true)
    @Mapping(target = "imageUrl", ignore = true)
    ParkingFacility toEntity(ParkingFacilityRequest request);

    @Mapping(target = "email", source = "contactInfo.email")
    @Mapping(target = "telephone", source = "contactInfo.telephone")
    @Mapping(target = "areaId", source = "area.id")
    @Mapping(target = "areaName", source = "area.name")
    ParkingFacilityResponse toResponse(ParkingFacility parkingFacility);
}
