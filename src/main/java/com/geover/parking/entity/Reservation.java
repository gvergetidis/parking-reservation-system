package com.geover.parking.entity;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.PrePersist;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name="reservations")
@Getter @Setter @NoArgsConstructor
public class Reservation {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Integer id;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime startDateTime;
    
    @Column(nullable = false)
    private LocalDateTime endDateTime;

    @Column(name = "hold_expires_at")
    private LocalDateTime holdExpiresAt;

    @Column(name = "start_reminder_sent", nullable = false)
    private boolean startReminderSent = false;

    @Column(name = "end_reminder_sent", nullable = false)
    private boolean endReminderSent = false;

    @Column(name = "total_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalPrice;

    @NotNull
    @Enumerated(EnumType.ORDINAL)
    @Column(nullable = false)
    private ReservationStatus reservationStatus = ReservationStatus.Pending_Payment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id", nullable = false)
    private Vehicle vehicle;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "registredUser_id", nullable = false)
    private RegistredUser registredUser;
     

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parkingSpot_id", nullable = false)
    private ParkingSpot parkingSpot;

    @OneToMany(mappedBy = "reservation", fetch = FetchType.LAZY)
    private List<Payment> payments = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public Reservation(LocalDateTime startDateTime, LocalDateTime endDateTime, Vehicle vehicle, RegistredUser registredUser, ParkingSpot parkingSpot){
        if (endDateTime.isBefore(startDateTime) || endDateTime.isEqual(startDateTime)) {
            throw new IllegalArgumentException("End must be after start");
        }
        this.startDateTime = startDateTime;
        this.endDateTime = endDateTime;
        this.vehicle = vehicle;
        this.registredUser = registredUser;
        this.parkingSpot = parkingSpot;
        this.reservationStatus = ReservationStatus.Pending_Payment;
    }

    public void calculateTotalPrice() {
        long minutes = java.time.Duration.between(startDateTime, endDateTime).toMinutes();
        long billableHours = (long) Math.ceil(minutes / 60.0);
        this.totalPrice = parkingSpot.getParkingFacility().getHourlyRate()
                .multiply(BigDecimal.valueOf(billableHours))
                .setScale(2, RoundingMode.HALF_UP);
    }
    public long getNumberOfHours() {
        long minutes = java.time.Duration.between(startDateTime, endDateTime).toMinutes();
        return (long) Math.ceil(minutes / 60.0);
    }
}
