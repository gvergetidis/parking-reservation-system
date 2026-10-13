package com.geover.parking.dto;

public class ParkingFacilityResponse {
    private Integer id;
    private String name;
    private String telephone;   
    private String email;

    public ParkingFacilityResponse(Integer id, String name, String telephone, String email) {
        this.id = id;
        this.name = name;
        this.telephone = telephone;
        this.email = email;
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

}