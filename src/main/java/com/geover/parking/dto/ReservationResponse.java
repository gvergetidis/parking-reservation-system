package com.geover.parking.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ReservationResponse {
    private Integer id;
    private LocalDateTime startDateTime;
    private LocalDateTime endDateTime;
    private BigDecimal totalPrice;
    private String reservationStatus;
    private String facilityName;
    private String facilityImageUrl;
    private String vehicleLicensePlate;
    private String parkingSpotName;
    private Integer parkingSpotFloor;
    private Integer parkingSpotRow;
    private Integer parkingSpotNumber;
    private BigDecimal hourlyRate;
    private long numberOfHours;
    private LocalDateTime createdAt;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }


    public LocalDateTime getStartDateTime() {
        return startDateTime;
    }

    public LocalDateTime getEndDateTime() {
        return endDateTime;
    }

    public void setStartDateTime(LocalDateTime startDateTime) {
        this.startDateTime = startDateTime;
    }

    public void setEndDateTime(LocalDateTime endDateTime) {
        this.endDateTime = endDateTime;
    }

    public BigDecimal getTotalPrice() { return totalPrice; }
    public void setTotalPrice(BigDecimal totalPrice) { this.totalPrice = totalPrice; }
    public String getReservationStatus() { return reservationStatus; }
    public void setReservationStatus(String reservationStatus) { this.reservationStatus = reservationStatus; }
    public String getFacilityName() { return facilityName; }
    public void setFacilityName(String facilityName) { this.facilityName = facilityName; }
    public String getFacilityImageUrl() { return facilityImageUrl; }
    public void setFacilityImageUrl(String facilityImageUrl) { this.facilityImageUrl = facilityImageUrl; }
    public String getVehicleLicensePlate() { return vehicleLicensePlate; }
    public void setVehicleLicensePlate(String vehicleLicensePlate) { this.vehicleLicensePlate = vehicleLicensePlate; }
    public String getParkingSpotName() { return parkingSpotName; }
    public void setParkingSpotName(String parkingSpotName) { this.parkingSpotName = parkingSpotName; }
    public Integer getParkingSpotFloor() { return parkingSpotFloor; }
    public void setParkingSpotFloor(Integer value) { this.parkingSpotFloor = value; }
    public Integer getParkingSpotRow() { return parkingSpotRow; }
    public void setParkingSpotRow(Integer value) { this.parkingSpotRow = value; }
    public Integer getParkingSpotNumber() { return parkingSpotNumber; }
    public void setParkingSpotNumber(Integer value) { this.parkingSpotNumber = value; }
    public BigDecimal getHourlyRate() { return hourlyRate; }
    public void setHourlyRate(BigDecimal hourlyRate) { this.hourlyRate = hourlyRate; }
    public long getNumberOfHours() { return numberOfHours; }
    public void setNumberOfHours(long numberOfHours) { this.numberOfHours = numberOfHours; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
