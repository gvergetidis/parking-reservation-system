package com.geover.parking.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name="parkingspots")
@Getter @Setter @NoArgsConstructor
public class ParkingSpot {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Integer id;
    
    @NotBlank
    @Column(nullable = false)
    private String name; 

    @Column
    @Positive
    private Integer floor;

    @Column
    @Positive
    private Integer row;

    @Column
    @Positive
    private Integer spot;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parkingfacility_id",nullable = false)
    private ParkingFacility parkingFacility;

    public ParkingSpot(String name, ParkingFacility parkingFacility){
        this.name = name;
        this.parkingFacility = parkingFacility;
    }

    public ParkingSpot(Integer floor, Integer row, Integer spot, ParkingFacility parkingFacility){
        this.floor = floor;
        this.row = row;
        this.spot = spot;
        this.name = generateName(floor, row, spot);
        this.parkingFacility = parkingFacility;
    }

    public static String generateName(Integer floor, Integer row, Integer spot) {
        if (floor == null || row == null || spot == null) {
            throw new IllegalArgumentException("Floor, row, and spot are required");
        }
        return String.format("F%02d-R%02d-S%02d", floor, row, spot);
    }

    @PrePersist
    @PreUpdate
    private void refreshGeneratedName() {
        if (floor != null && row != null && spot != null) {
            name = generateName(floor, row, spot);
        }
    }
        public ParkingSpot(String name){
        this.name = name;

    }

}
