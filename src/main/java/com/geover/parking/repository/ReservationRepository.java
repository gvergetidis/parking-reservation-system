package com.geover.parking.repository;

import java.util.List;
import java.util.Optional;
import java.time.LocalDateTime;

import org.springframework.data.jpa.repository.JpaRepository;

import com.geover.parking.entity.RegistredUser;
import com.geover.parking.entity.Reservation;
import com.geover.parking.entity.ReservationStatus;

public interface ReservationRepository extends JpaRepository<Reservation, Integer> {
    List<Reservation> findAllByRegistredUserOrderByCreatedAtDesc(RegistredUser user);
    Optional<Reservation> findById(Integer id);
    List<Reservation> findByReservationStatusAndHoldExpiresAtBefore(ReservationStatus status,LocalDateTime time);
    List<Reservation> findByReservationStatusAndStartDateTimeLessThanEqual(ReservationStatus status, LocalDateTime time);
    List<Reservation> findByReservationStatusAndEndDateTimeLessThanEqual(ReservationStatus status, LocalDateTime time);
    List<Reservation> findByReservationStatusAndStartReminderSentFalse(ReservationStatus status);
    List<Reservation> findByReservationStatusAndEndReminderSentFalse(ReservationStatus status);
}
