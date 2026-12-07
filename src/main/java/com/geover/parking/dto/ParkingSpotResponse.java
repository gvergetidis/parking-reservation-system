package com.geover.parking.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ParkingSpotResponse {
    private Integer id;
    private String name;
    private Integer floor;
    private Integer row;
    private Integer spot;
}
