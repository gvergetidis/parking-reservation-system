package com.geover.parking.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.geover.parking.dto.ReservationPaymentInitResponseDto;
import com.geover.parking.dto.ReservationRequest;
import com.geover.parking.dto.ReservationResponse;
import com.geover.parking.entity.Reservation;
import com.geover.parking.mapper.ReservationMapper;
import com.geover.parking.service.ReservationService;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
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

    @PreAuthorize("hasRole('USER')")
    @PostMapping
    public ReservationResponse postReservation(@RequestBody ReservationRequest reservation, Authentication authentication) {
        Reservation createdReservation = reservationService.createReservation(reservation, authentication);
        return reservationMapper.toResponse(createdReservation);
    }

    @GetMapping
    public List<ReservationResponse> getReservations(Authentication authentication) {
        List<Reservation> reservations = reservationService.getAllReservations(authentication.getName());
        return reservations.stream()
                .map(reservationMapper::toResponse)
                .toList();
    }

    @PostMapping("/{reservationId}/payments")
    public ResponseEntity<ReservationPaymentInitResponseDto> initiateReservationPayment(@PathVariable Integer reservationId, Authentication authentication) throws Exception {
        ReservationPaymentInitResponseDto response = new ReservationPaymentInitResponseDto(reservationService.initiateReservationPayment(reservationId, authentication));
        return new ResponseEntity<>(response, HttpStatus.OK);
    }
    
}
