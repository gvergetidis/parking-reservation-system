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
    @Mapping(target = "payments", ignore = true)
    @Mapping(target = "totalPrice", ignore = true)
    @Mapping(target = "holdExpiresAt", ignore = true)
    @Mapping (target = "createdAt", ignore = true)
    @Mapping (target = "startReminderSent", ignore = true)
    @Mapping (target = "endReminderSent", ignore = true)
    Reservation toEntity(ReservationRequest request);

    @Mapping(target = "facilityName", source = "parkingSpot.parkingFacility.name")
    @Mapping(target = "facilityImageUrl", source = "parkingSpot.parkingFacility.imageUrl")
    @Mapping(target = "vehicleLicensePlate", source = "vehicle.licensePlate")
    @Mapping(target = "parkingSpotName", expression = "java(formatParkingSpot(reservation))")
    @Mapping(target = "parkingSpotFloor", source = "parkingSpot.floor")
    @Mapping(target = "parkingSpotRow", source = "parkingSpot.row")
    @Mapping(target = "parkingSpotNumber", source = "parkingSpot.spot")
    @Mapping(target = "hourlyRate", source = "parkingSpot.parkingFacility.hourlyRate")
    @Mapping(target = "numberOfHours", expression = "java(reservation.getNumberOfHours())")
    // @Mapping(target = "reservationStatus", source = "reservationStatus")
    ReservationResponse toResponse(Reservation reservation);

    default String formatParkingSpot(Reservation reservation) {
        if (reservation.getParkingSpot() == null) return null;
        var spot = reservation.getParkingSpot();
        if (spot.getFloor() == null || spot.getRow() == null || spot.getSpot() == null) return spot.getName();
        return "Floor " + spot.getFloor() + " · Row " + spot.getRow() + " · Spot " + spot.getSpot();
    }
}
