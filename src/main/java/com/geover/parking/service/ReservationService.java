package com.geover.parking.service;

import com.geover.parking.ParkingApplication;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import com.geover.parking.dto.ReservationRequest;
import com.geover.parking.entity.RegistredUser;
import com.geover.parking.entity.Reservation;
import com.geover.parking.mapper.ReservationMapper;
import com.geover.parking.repository.ParkingSpotRepository;
import com.geover.parking.repository.RegistredUserRepository;
import com.geover.parking.repository.ReservationRepository;
import com.geover.parking.repository.VehicleRepository;

@Service 
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final VehicleRepository vehicleRepository;
    private final RegistredUserRepository registredUserRepository;
    private final ParkingSpotRepository parkingSpotRepository;
    private final ReservationMapper reservationMapper;

    public ReservationService(ReservationRepository reservationRepository, VehicleRepository vehicleRepository, ParkingSpotRepository parkingSpotRepository, ReservationMapper reservationMapper, RegistredUserRepository registredUserRepository) {
        this.reservationRepository = reservationRepository;
        this.vehicleRepository = vehicleRepository;
        this.parkingSpotRepository = parkingSpotRepository;
        this.reservationMapper = reservationMapper;
        this.registredUserRepository = registredUserRepository;

    }

    public List<Reservation> getAllReservations(String username) {
        RegistredUser user = registredUserRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Registered user not found"));
        return reservationRepository.findAllByRegistredUser(user);
    }
    
    public Reservation createReservation(ReservationRequest reservationRequest, Authentication authentication) {
        Reservation reservation = reservationMapper.toEntity(reservationRequest);
        reservation.setVehicle(vehicleRepository.findById(reservationRequest.getVehicle_id()).orElseThrow(() -> new RuntimeException("Vehicle not found")));
        reservation.setParkingSpot(parkingSpotRepository.findById(reservationRequest.getParkingSpot_id()).orElseThrow(() -> new RuntimeException("Parking spot not found")));
        // find registred user fromt the jwt token and set it to the reservation
        String username = authentication.getName();
        RegistredUser user = registredUserRepository.findByUsername(username).orElseThrow(() -> new RuntimeException("Registered user not found"));
        reservation.setRegistredUser(user);

        //verify that the selected vehicle belongs to the authenticated user
        if (!reservation.getVehicle().getRegistredUser().getId().equals(user.getId())) {
            throw new RuntimeException("Selected vehicle does not belong to the authenticated user");
        }
        if (parkingSpotRepository.isParkingSpotReserved(reservation.getParkingSpot().getId(), reservation.getStartDateTime(), reservation.getEndDateTime())) {
            throw new RuntimeException("Selected parking spot is already reserved for the selected time range");
        }
        reservation.calculateTotalPrice();
        return reservationRepository.save(reservation);
    }
}
