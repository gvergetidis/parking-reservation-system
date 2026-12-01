package com.geover.parking.dto;

import java.util.List;

public class ParkingFacilityResponse {
    private Integer id;
    private String name;
    private String imageUrl;
    private String telephone;   
    private String email;
    private Integer areaId;
    private Double latitude;
    private Double longitude;
    private Double hourlyRate;
    private String areaName;
    List<ParkingSpotResponse> parkingSpots;
    
    public ParkingFacilityResponse(Integer id, String name, String imageUrl, String telephone, String email, Integer areaId, String areaName, List<ParkingSpotResponse> parkingSpots, Double latitude, Double longitude, Double hourlyRate) {
        this.id = id;
        this.name = name;
        this.imageUrl = imageUrl;
        this.telephone = telephone;
        this.email = email;
        this.areaId = areaId;
        this.areaName = areaName;
        this.parkingSpots = parkingSpots;
        this.latitude = latitude;
        this.longitude = longitude;
        this.hourlyRate = hourlyRate;
    }

    // Getters
    public Integer getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getImageUrl() { return imageUrl; }

    public String getTelephone() {
        return telephone;
    }

    public String getEmail() {
        return email;
    }  

    public List<ParkingSpotResponse> getParkingSpots() {
        return parkingSpots;
    }

    public Double getLatitude() {
        return latitude;
    }
    
    public Double getLongitude() {
        return longitude;
    }
    public Double getHourlyRate() { return hourlyRate; }
  


    public Integer getAreaId() { return areaId; }
    public String getAreaName() { return areaName; }
}
