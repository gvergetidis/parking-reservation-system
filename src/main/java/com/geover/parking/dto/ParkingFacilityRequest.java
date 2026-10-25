package com.geover.parking.dto;

import java.util.List;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class ParkingFacilityRequest {
    @NotBlank
    private String name;

    @NotBlank
    private String telephone;   

    @NotBlank
    @Email
    private String email;

    @NotNull
    private Integer areaId;
    
    private List<ParkingSpotRequest> parkingSpots;
    
    public List<ParkingSpotRequest> getParkingSpots() {
        return parkingSpots;
    }

    public void setParkingSpots(List<ParkingSpotRequest> parkingSpots) {
        this.parkingSpots = parkingSpots;
    }

    // Getters and setters
    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }
    public String getTelephone() {
        return telephone;
    }
    public void setTelephone(String telephone) {
        this.telephone = telephone;
    }
    public String getEmail() {
        return email;
    }   
    public void setEmail(String email) {
        this.email = email;
    }

    public Integer getAreaId() {
        return areaId;
    }
    public void setAreaId(Integer areaId) {
        this.areaId = areaId;
    }
    
    // public String getLocation() {
    //     return location;
    // }

    // public void setLocation(String location) {
    //     this.location = location;
    // }
}
