package com.geover.parking.dto;

import jakarta.validation.constraints.NotBlank;

public class ParkingSpotRequest {
    @NotBlank
    private String name;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }
}
