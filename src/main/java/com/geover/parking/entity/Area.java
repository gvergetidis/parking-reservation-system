package com.geover.parking.entity;

import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name="areas")
@Getter @Setter @NoArgsConstructor
public class Area {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Integer id;
    
    @NotBlank
    @Column(nullable = false)
    private String name; 

    @OneToMany(mappedBy = "area")
    private List<ParkingFacility> parkingFacilities = new ArrayList<>();

    public Area(String name){
        this.name = name;
    }

    public void addParkingFacility(ParkingFacility parkingFacility){
        this.parkingFacilities.add(parkingFacility);
        parkingFacility.setArea(this);
    }

}
