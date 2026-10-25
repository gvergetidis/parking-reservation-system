package com.geover.parking.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import com.geover.parking.dto.VehicleRequest;
import com.geover.parking.dto.VehicleResponse;
import com.geover.parking.entity.Vehicle;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface VehicleMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "registredUser", ignore = true)
    Vehicle toEntity(VehicleRequest request);

    VehicleResponse toResponse(Vehicle vehicle);
}
