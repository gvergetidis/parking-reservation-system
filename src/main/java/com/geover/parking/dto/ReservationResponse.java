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
    // private VehicleResponse vehicle;
    // private ParkingSpotResponse parkingSpot;
    // private PaymentResponse payment;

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
}
