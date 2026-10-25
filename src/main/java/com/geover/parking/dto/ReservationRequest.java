package com.geover.parking.dto;
import java.time.LocalDateTime;
import jakarta.validation.constraints.NotBlank;

public class ReservationRequest {
    @NotBlank(message = "Start date and time is required")
    private String startDateTime;

    @NotBlank(message = "End date and time is required")
    private String endDateTime;

    @NotBlank(message = "Vehicle ID is required")
    private Integer vehicle_id;

    @NotBlank(message = "Parking spot ID is required")
    private Integer parkingSpot_id;


    public String getStartDateTime() {
        return startDateTime;
    }

    public String getEndDateTime() {
        return endDateTime;
    }

    public Integer getVehicle_id() {
        return vehicle_id;
    }

    public Integer getParkingSpot_id() {
        return parkingSpot_id;
    }
    // public void setStartDateTime(LocalDateTime startDateTime) {
    //     this.startDateTime = startDateTime;
    // }

    // public void setEndDateTime(LocalDateTime endDateTime) {
    //     this.endDateTime = endDateTime;
    // }

    public void setVehicle_id(Integer vehicle_id) {
        this.vehicle_id = vehicle_id;
    }

    public void setParkingSpot_id(Integer parkingSpot_id) {
        this.parkingSpot_id = parkingSpot_id;
    }
}
