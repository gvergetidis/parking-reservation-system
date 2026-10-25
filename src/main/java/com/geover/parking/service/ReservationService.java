package com.geover.parking.service;

import org.springframework.stereotype.Service;

import com.geover.parking.dto.ReservationRequest;
import com.geover.parking.entity.Reservation;
import com.geover.parking.mapper.ReservationMapper;
import com.geover.parking.repository.ParkingSpotRepository;
import com.geover.parking.repository.ReservationRepository;
import com.geover.parking.repository.VehicleRepository;

@Service 
public class ReservationService {
    private final ReservationRepository reservationRepository;
    private final VehicleRepository vehicleRepository;
    // private final RegistredUserRepository registredUserRepository;
    private final ParkingSpotRepository parkingSpotRepository;
    private final ReservationMapper reservationMapper;

    public ReservationService(ReservationRepository reservationRepository, VehicleRepository vehicleRepository, ParkingSpotRepository parkingSpotRepository, ReservationMapper reservationMapper) {
        this.reservationRepository = reservationRepository;
        this.vehicleRepository = vehicleRepository;
        this.parkingSpotRepository = parkingSpotRepository;
        this.reservationMapper = reservationMapper;
    }
    
    public Reservation createReservation(ReservationRequest reservationRequest) {
        Reservation reservation = reservationMapper.toEntity(reservationRequest);
        reservation.setVehicle(vehicleRepository.findById(reservationRequest.getVehicle_id()).orElseThrow(() -> new RuntimeException("Vehicle not found")));
        reservation.setParkingSpot(parkingSpotRepository.findById(reservationRequest.getParkingSpot_id()).orElseThrow(() -> new RuntimeException("Parking spot not found")));
        
        return reservationRepository.save(reservation);
    }
}
