package com.geover.parking.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class ParkingSpotRequest {
    @NotNull @Positive
    private Integer floor;
    @NotNull @Positive
    private Integer row;
    @NotNull @Positive
    private Integer spot;

    public Integer getFloor() { return floor; }
    public void setFloor(Integer floor) { this.floor = floor; }
    public Integer getRow() { return row; }
    public void setRow(Integer row) { this.row = row; }
    public Integer getSpot() { return spot; }
    public void setSpot(Integer spot) { this.spot = spot; }
}
