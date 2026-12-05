package com.geover.parking.entity;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name="parkingfacilities")
@Getter @Setter @NoArgsConstructor
public class ParkingFacility {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Integer id;
    
    @NotBlank
    @Column(nullable = false)
    private String name; 

    @Column(name = "image_url")
    private String imageUrl;

    @NotNull
    @Column(nullable = false)
    private Double latitude;

    @NotNull
    @Column(nullable = false)
    private Double longitude;

    @Positive
    @Column(name = "hourly_rate", nullable = false, precision = 10, scale = 2)
    private BigDecimal hourlyRate;

    @Embedded
    private ContactInfo contactInfo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "area_id",nullable = false)
    private Area area;

    @OneToMany(
        mappedBy = "parkingFacility",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private List<ParkingSpot> parkingSpots = new ArrayList<>();

    public ParkingFacility(String name, ContactInfo contactInfo){
        this.name = name;
        this.contactInfo = contactInfo;
    }

    public void addParkingSpot(ParkingSpot parkingSpot){
        this.parkingSpots.add(parkingSpot);
        parkingSpot.setParkingFacility(this);
    }

}
