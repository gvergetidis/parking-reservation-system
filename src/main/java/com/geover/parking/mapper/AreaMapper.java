package com.geover.parking.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import com.geover.parking.dto.AreaRequest;
import com.geover.parking.dto.AreaResponse;
import com.geover.parking.entity.Area;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface AreaMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "parkingFacilities", ignore = true)
    Area toEntity(AreaRequest request);

    AreaResponse toResponse(Area area);
}
