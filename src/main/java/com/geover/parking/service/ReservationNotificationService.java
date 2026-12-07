package com.geover.parking.service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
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

    private static final DateTimeFormatter EMAIL_DATE_TIME = DateTimeFormatter.ofPattern("EEEE, d MMMM yyyy 'at' HH:mm", Locale.ENGLISH);

    private final ReservationRepository reservationRepository;
    private final EmailService emailService;
    private final ZoneId timeZone;
    private final String frontendUrl;

    public ReservationNotificationService(
            ReservationRepository reservationRepository,
            EmailService emailService,
            @Value("${app.time-zone:Europe/Athens}") String timeZone,
            @Value("${frontend.url:http://localhost:5173}") String frontendUrl) {
        this.reservationRepository = reservationRepository;
        this.emailService = emailService;
        this.timeZone = ZoneId.of(timeZone);
        this.frontendUrl = frontendUrl;
    }

    @Scheduled(fixedRate = 60_000)
    @Transactional
    public void processScheduledReservationTasks() {
        LocalDateTime now = LocalDateTime.now(timeZone);
        log.info("Running scheduled reservation task at {} ({})", now, timeZone);
        processStatusTransitions(now);
        processStartReminders(now);
        processEndReminders(now);
    }

    private void processStatusTransitions(LocalDateTime now) {
        List<Reservation> confirmedReservations = reservationRepository
                .findByReservationStatusAndStartDateTimeLessThanEqual(ReservationStatus.Confirmed, now);
        for (Reservation reservation : confirmedReservations) {
            reservation.setReservationStatus(ReservationStatus.Active);
        }

        List<Reservation> activeReservations = reservationRepository
                .findByReservationStatusAndEndDateTimeLessThanEqual(ReservationStatus.Active, now);
        for (Reservation reservation : activeReservations) {
            reservation.setReservationStatus(ReservationStatus.Completed);
        }

        if (!confirmedReservations.isEmpty() || !activeReservations.isEmpty()) {
            reservationRepository.saveAll(confirmedReservations);
            reservationRepository.saveAll(activeReservations);
            log.info("Updated reservation statuses: {} confirmed to active, {} active to completed",
                    confirmedReservations.size(), activeReservations.size());
        }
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

                continue;
            }

            log.info("Sending start reminder for reservation {} to {}",
                    reservation.getId(), reservation.getRegistredUser().getEmail());

            try {
                emailService.sendEmail(
                        reservation.getRegistredUser().getEmail(),
                        "Reminder: Your parking reservation starts in 1 hour",
                        buildStartReminder(reservation),
                        buildStartReminderHtml(reservation));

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
                        buildEndReminder(reservation),
                        buildEndReminderHtml(reservation));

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
                parkingSpotLabel(reservation),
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
                parkingSpotLabel(reservation),
                reservation.getEndDateTime(),
                reservation.getParkingSpot().getParkingFacility().getHourlyRate());
    }

    private String reservationLink(Reservation reservation) {
        return frontendUrl.replaceAll("/$", "") + "/login?redirect=" + java.net.URLEncoder.encode("/reservations/" + reservation.getId(), java.nio.charset.StandardCharsets.UTF_8);
    }

    private String buildStartReminderHtml(Reservation reservation) {
        return buildHtml(reservation, "Your reservation starts in 1 hour", "Please arrive on time to use your reserved parking spot.", reservationLink(reservation));
    }

    private String buildEndReminderHtml(Reservation reservation) {
        return buildHtml(reservation, "Your reservation ends in 30 minutes", "Please retrieve your vehicle before the reservation ends. Staying beyond the reserved period may result in additional charges.", reservationLink(reservation));
    }

    private String buildHtml(Reservation reservation, String title, String message, String link) {
        String firstName = escape(reservation.getRegistredUser().getFname());
        String facility = escape(reservation.getParkingSpot().getParkingFacility().getName());
        String spot = escape(parkingSpotLabel(reservation));
        String start = escape(reservation.getStartDateTime().format(EMAIL_DATE_TIME));
        String end = escape(reservation.getEndDateTime().format(EMAIL_DATE_TIME));
        String total = escape(String.format(Locale.ENGLISH, "%.2f", reservation.getTotalPrice()));
        return """
                <!doctype html>
                <html>
                <body style="margin:0;background:#f6f7f9;font-family:Arial,sans-serif;color:#172033">
                <div style="max-width:620px;margin:32px auto;background:#fff;border:1px solid #e7e9ee;border-radius:16px;overflow:hidden">
                  <div style="background:#172033;padding:24px 32px;color:#fff;font-size:22px;font-weight:700">parkly</div>
                  <div style="padding:32px"><div style="color:#e46738;font-size:12px;font-weight:700;letter-spacing:2px">RESERVATION REMINDER</div>
                  <h1 style="font-size:28px;margin:12px 0 8px">%s</h1><p style="color:#667085;font-size:16px;line-height:1.6">Hi %s, %s</p>
                  <div style="background:#fff8f4;border-radius:12px;padding:20px;margin:24px 0;line-height:1.8"><b>%s</b><br>Parking spot: %s<br>Start: %s<br>End: %s<br>Total: €%s</div>
                  <a href="%s" style="display:inline-block;background:#f27d4b;color:#fff;text-decoration:none;padding:14px 22px;border-radius:10px;font-weight:700">View reservation</a>
                  <p style="color:#98a2b3;font-size:12px;line-height:1.5;margin-top:28px">You may need to sign in before viewing your reservation. This email was sent by Parkly.</p></div>
                </div>
                </body>
                </html>
                """.formatted(title, firstName, message, facility, spot, start, end, total, link);
    }

    private String escape(String value) {
        return value == null ? "" : value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    private String parkingSpotLabel(Reservation reservation) {
        var spot = reservation.getParkingSpot();
        if (spot.getFloor() == null || spot.getRow() == null || spot.getSpot() == null) {
            return spot.getName();
        }
        return "Floor " + spot.getFloor() + "  Row " + spot.getRow() + "  Spot " + spot.getSpot();
    }
}
