package com.geover.parking.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

import com.geover.parking.entity.ParkingSpot;

public interface ParkingSpotRepository extends JpaRepository<ParkingSpot, Integer> {
    boolean existsById(Integer id);

    // This method retrieves a ParkingSpot entity by its ID with a pessimistic write lock.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM ParkingSpot s WHERE s.id = :id")
    Optional<ParkingSpot> findByIdForUpdate(@Param("id") Integer id);

    // This method checks if a parking spot is unavailable for a given time range.
    // It returns true if there is an existing reservation for the parking spot that overlaps with the specified time range 
    // and has a status of either Confirmed, Active, or Pending_Payment (with a hold expiration time in the future).
    @Query("""
        SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END
        FROM Reservation r
        WHERE r.parkingSpot.id = :parkingSpotId AND r.startDateTime < :endDateTime AND r.endDateTime > :startDateTime
        AND ( r.reservationStatus IN (ReservationStatus.Confirmed,ReservationStatus.Active) 
            OR (r.reservationStatus = ReservationStatus.Pending_Payment AND r.holdExpiresAt > :now)
        )
    """)
    boolean isParkingSpotUnavailable( @Param("parkingSpotId") Integer parkingSpotId, @Param("startDateTime") java.time.LocalDateTime startDateTime, @Param("endDateTime") java.time.LocalDateTime endDateTime, @Param("now") java.time.LocalDateTime now);
}
