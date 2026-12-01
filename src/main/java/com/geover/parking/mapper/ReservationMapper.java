package com.geover.parking.mapper;

import org.mapstruct.ReportingPolicy;
import com.geover.parking.dto.ReservationRequest;
import com.geover.parking.dto.ReservationResponse;
import com.geover.parking.entity.Reservation;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface ReservationMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "vehicle", ignore = true)
    @Mapping(target = "registredUser", ignore = true)
    @Mapping(target = "parkingSpot", ignore = true)
    @Mapping(target = "reservationStatus", ignore = true)
    @Mapping(target = "payment", ignore = true)
    @Mapping(target = "totalPrice", ignore = true)
    Reservation toEntity(ReservationRequest request);

    ReservationResponse toResponse(Reservation reservation);
}
