package com.geover.parking.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.geover.parking.entity.ParkingSpot;

public interface ParkingSpotRepository extends JpaRepository<ParkingSpot, Integer> {
    boolean existsById(Integer id);

  @Query("""
        SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END
        FROM Reservation r
        WHERE r.parkingSpot.id = :parkingSpotId
          AND r.startDateTime < :endDateTime
          AND r.endDateTime > :startDateTime
    """)
    boolean isParkingSpotReserved(@Param("parkingSpotId") Integer parkingSpotId, @Param("startDateTime") java.time.LocalDateTime startDateTime,@Param("endDateTime")  java.time.LocalDateTime endDateTime);
}
