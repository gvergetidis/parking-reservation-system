package com.geover.parking.repository;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDateTime;
import java.math.BigDecimal;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import com.geover.parking.entity.Area;
import com.geover.parking.entity.ContactInfo;
import com.geover.parking.entity.ParkingFacility;
import com.geover.parking.entity.ParkingSpot;
import com.geover.parking.entity.RegistredUser;
import com.geover.parking.entity.Reservation;
import com.geover.parking.entity.ReservationStatus;
import com.geover.parking.entity.Vehicle;

//spring.flyway.enabled=true
//spring.jpa.hibernate.ddl-auto=validate
@DataJpaTest(properties = {
        "spring.flyway.enabled=false",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
@Testcontainers
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class ReservationRepositoryTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:16");

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private AreaRepository areaRepository;

    @Autowired
    private ParkingFacilityRepository parkingFacilityRepository;

    @Autowired
    private ParkingSpotRepository parkingSpotRepository;

    @Autowired
    private RegistredUserRepository registredUserRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Test
    void savesAndLoadsReservation() {
        Area area = areaRepository.save(new Area("Center"));

        ParkingFacility facility = new ParkingFacility(
                "Main Parking",
                new ContactInfo("2101234567", "info@parking.com"));
        facility.setLatitude(37.9838);
        facility.setLongitude(23.7275);
        facility.setHourlyRate(new BigDecimal("3.50"));
        facility.setArea(area);
        facility = parkingFacilityRepository.save(facility);

        ParkingSpot spot = new ParkingSpot("A1");
        spot.setParkingFacility(facility);
        spot = parkingSpotRepository.save(spot);

        RegistredUser user = registredUserRepository.save(
                new RegistredUser("Geo", "Verg", "geo@example.com", "geo", "password123"));

        Vehicle vehicle = new Vehicle();
        vehicle.setLicensePlate("XYZ-1234");
        vehicle.setRegistredUser(user);
        vehicle = vehicleRepository.save(vehicle);

        Reservation reservation = new Reservation(
                LocalDateTime.of(2026, 8, 27, 10, 0),
                LocalDateTime.of(2026, 8, 27, 12, 0),
                vehicle,
                user,
                spot);
        reservation.calculateTotalPrice();

        Reservation savedReservation = reservationRepository.saveAndFlush(reservation);
        Reservation loadedReservation = reservationRepository.findById(savedReservation.getId()).orElseThrow();

        assertThat(loadedReservation.getId()).isNotNull();
        assertThat(loadedReservation.getStartDateTime()).isEqualTo(reservation.getStartDateTime());
        assertThat(loadedReservation.getEndDateTime()).isEqualTo(reservation.getEndDateTime());
        assertThat(loadedReservation.getTotalPrice()).isEqualByComparingTo("7.00");
        assertThat(loadedReservation.getReservationStatus())
                .isEqualTo(ReservationStatus.Pending_Payment);
    }
}
