package com.geover.parking.service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.geover.parking.entity.Reservation;
import com.geover.parking.entity.ReservationStatus;
import com.geover.parking.repository.ReservationRepository;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class ReservationNotificationService {

    private final ReservationRepository reservationRepository;
    private final EmailService emailService;
    private final ZoneId timeZone;

    public ReservationNotificationService(
            ReservationRepository reservationRepository,
            EmailService emailService,
            @Value("${app.time-zone:Europe/Athens}") String timeZone) {
        this.reservationRepository = reservationRepository;
        this.emailService = emailService;
        this.timeZone = ZoneId.of(timeZone);
    }

    @Scheduled(fixedRate = 60_000)
    @Transactional
    public void processReservationNotifications() {
        LocalDateTime now = LocalDateTime.now(timeZone);
        log.info("Running reservation email notification check at {} ({})", now, timeZone);
        processStartReminders(now);
        processEndReminders(now);
    }

    private void processStartReminders(LocalDateTime now) {
        List<Reservation> reservations = reservationRepository
                .findByReservationStatusAndStartReminderSentFalse(ReservationStatus.Confirmed);
        log.info("Start-reminder candidates found: {}", reservations.size());

        for (Reservation reservation : reservations) {
            LocalDateTime reminderTime = reservation.getStartDateTime().minusHours(1);

            if (reminderTime.isAfter(now) || !reservation.getStartDateTime().isAfter(now)) {
                if(reminderTime.isAfter(now)) {
                    log.info("Skipping reservation {}: reminderTime={} after now={}",
                            reservation.getId(), reminderTime, now);
                }
                if(!reservation.getStartDateTime().isAfter(now)) {
                    log.info("Skipping reservation {}: startDateTime={} before now={}",
                            reservation.getId(), reservation.getStartDateTime(), now);
                }

                        reservation.getId(), reminderTime, now, reservation.getStartDateTime());
                continue;
            }

            log.info("Sending start reminder for reservation {} to {}",
                    reservation.getId(), reservation.getRegistredUser().getEmail());

            try {
                emailService.sendEmail(
                        reservation.getRegistredUser().getEmail(),
                        "Reminder: Your parking reservation starts in 1 hour",
                        buildStartReminder(reservation));

                reservation.setStartReminderSent(true);
                reservationRepository.save(reservation);
            } catch (Exception exception) {
                log.error("Failed to send start reminder for reservation {}",
                        reservation.getId(), exception);
            }
        }
    }

    private void processEndReminders(LocalDateTime now) {
        List<Reservation> reservations = reservationRepository
                .findByReservationStatusAndEndReminderSentFalse(ReservationStatus.Confirmed);
        log.info("End-reminder candidates found: {}", reservations.size());

        for (Reservation reservation : reservations) {
            LocalDateTime reminderTime = reservation.getEndDateTime().minusMinutes(30);

            if (reminderTime.isAfter(now) || !reservation.getEndDateTime().isAfter(now)) {
                continue;
            }

            log.info("Sending end reminder for reservation {} to {}",
                    reservation.getId(), reservation.getRegistredUser().getEmail());

            try {
                emailService.sendEmail(
                        reservation.getRegistredUser().getEmail(),
                        "Your parking reservation ends in 30 minutes",
                        buildEndReminder(reservation));

                reservation.setEndReminderSent(true);
                reservationRepository.save(reservation);
            } catch (Exception exception) {
                log.error("Failed to send end reminder for reservation {}",
                        reservation.getId(), exception);
            }
        }
    }

    private String buildStartReminder(Reservation reservation) {
        return """
                Hello %s,

                Your parking reservation starts in 1 hour.

                Parking facility: %s
                Parking spot: %s
                Start time: %s (Europe/Athens)
                End time: %s (Europe/Athens)
                Reservation price: %s

                Please arrive on time to use your reserved parking spot.
                """.formatted(
                reservation.getRegistredUser().getFname(),
                reservation.getParkingSpot().getParkingFacility().getName(),
                reservation.getParkingSpot().getName(),
                reservation.getStartDateTime(),
                reservation.getEndDateTime(),
                reservation.getTotalPrice());
    }

    private String buildEndReminder(Reservation reservation) {
        return """
                Hello %s,

                Your parking reservation ends in 30 minutes.

                Parking facility: %s
                Parking spot: %s
                End time: %s (Europe/Athens)
                Existing hourly price: %s

                Please retrieve your vehicle before the reservation ends.
                Staying beyond the reserved period may result in additional
                charges according to the existing hourly price.

                This is only a notification. No additional charge has been
                calculated or applied by this feature.
                """.formatted(
                reservation.getRegistredUser().getFname(),
                reservation.getParkingSpot().getParkingFacility().getName(),
                reservation.getParkingSpot().getName(),
                reservation.getEndDateTime(),
                reservation.getParkingSpot().getParkingFacility().getHourlyRate());
    }
}
