package com.geover.parking.dto;

import java.util.List;

public class ParkingFacilityResponse {
    private Integer id;
    private String name;
    private String telephone;   
    private String email;
    private Integer areaId;
    private String areaName;
    List<ParkingSpotResponse> parkingSpots;
    
    public ParkingFacilityResponse(Integer id, String name, String telephone, String email, Integer areaId, String areaName, List<ParkingSpotResponse> parkingSpots) {
        this.id = id;
        this.name = name;
        this.telephone = telephone;
        this.email = email;
        this.areaId = areaId;
        this.areaName = areaName;
        this.parkingSpots = parkingSpots;
    }

    // Getters
    public Integer getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getTelephone() {
        return telephone;
    }

    public String getEmail() {
        return email;
    }  

    public List<ParkingSpotResponse> getParkingSpots() {
        return parkingSpots;
    }

    public Integer getAreaId() { return areaId; }
    public String getAreaName() { return areaName; }
}
