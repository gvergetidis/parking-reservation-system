package com.geover.parking.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.geover.parking.dto.ReservationRequest;
import com.geover.parking.dto.ReservationResponse;
import com.geover.parking.entity.Reservation;
import com.geover.parking.mapper.ReservationMapper;
import com.geover.parking.service.ReservationService;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/reservations")
public class ReservationController {
    
    private final ReservationService reservationService;
    private final ReservationMapper reservationMapper;

    public ReservationController(ReservationService reservationService, ReservationMapper reservationMapper) {
        this.reservationService = reservationService;
        this.reservationMapper = reservationMapper;
    }

    @PostMapping
    public ReservationResponse postReservation(@RequestBody ReservationRequest reservation) {
        Reservation createdReservation = reservationService.createReservation(reservation);
        return reservationMapper.toResponse(createdReservation);
    }
    
}
