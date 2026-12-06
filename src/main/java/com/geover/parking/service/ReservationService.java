package com.geover.parking.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.geover.parking.dto.ReservationRequest;
import com.geover.parking.entity.Payment;
import com.geover.parking.entity.PaymentStatus;
import com.geover.parking.entity.RegistredUser;
import com.geover.parking.entity.Reservation;
import com.geover.parking.entity.ReservationStatus;
import com.geover.parking.mapper.ReservationMapper;
import com.geover.parking.repository.ParkingSpotRepository;
import com.geover.parking.repository.PaymentRepository;
import com.geover.parking.repository.RegistredUserRepository;
import com.geover.parking.repository.ReservationRepository;
import com.geover.parking.repository.VehicleRepository;
import com.stripe.exception.StripeException;
import com.stripe.model.Customer;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import com.stripe.model.checkout.Session;
import com.stripe.model.Refund;
import com.stripe.param.RefundCreateParams;
import com.stripe.param.CustomerCreateParams;
import com.stripe.param.checkout.SessionCreateParams;

import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;
@Slf4j
@Service 
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final VehicleRepository vehicleRepository;
    private final RegistredUserRepository registredUserRepository;
    private final ParkingSpotRepository parkingSpotRepository;
    private final ReservationMapper reservationMapper;
    private final PaymentRepository paymentRepository;
    private final String frontendUrl;

    public ReservationService(ReservationRepository reservationRepository, VehicleRepository vehicleRepository, ParkingSpotRepository parkingSpotRepository, ReservationMapper reservationMapper, RegistredUserRepository registredUserRepository, PaymentRepository paymentRepository, @Value("${frontend.url}") String frontendUrl) {
        this.reservationRepository = reservationRepository;
        this.vehicleRepository = vehicleRepository;
        this.parkingSpotRepository = parkingSpotRepository;
        this.reservationMapper = reservationMapper;
        this.registredUserRepository = registredUserRepository;
        this.paymentRepository = paymentRepository;
        this.frontendUrl = frontendUrl;
    }

    public List<Reservation> getAllReservations(String username) {
        RegistredUser user = registredUserRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Registered user not found"));
        return reservationRepository.findAllByRegistredUserOrderByCreatedAtDesc(user);
    }
    
    @Transactional
    public Reservation createReservation(ReservationRequest reservationRequest, Authentication authentication) {
        Reservation reservation = reservationMapper.toEntity(reservationRequest);
        reservation.setVehicle(vehicleRepository.findById(reservationRequest.getVehicle_id()).orElseThrow(() -> new RuntimeException("Vehicle not found")));
        // find parking spot with pessimistic lock to prevent concurrent reservations for the same spot
        reservation.setParkingSpot(parkingSpotRepository.findByIdForUpdate(reservationRequest.getParkingSpot_id()).orElseThrow(() -> new RuntimeException("Parking spot not found")));
        // find registred user fromt the jwt token and set it to the reservation
        String username = authentication.getName();
        RegistredUser user = registredUserRepository.findByUsername(username).orElseThrow(() -> new RuntimeException("Registered user not found"));
        reservation.setRegistredUser(user);

        //verify that the selected vehicle belongs to the authenticated user
        if (!reservation.getVehicle().getRegistredUser().getId().equals(user.getId())) {
            throw new RuntimeException("Selected vehicle does not belong to the authenticated user");
        }
        if (parkingSpotRepository.isParkingSpotUnavailable(
                reservation.getParkingSpot().getId(),
                reservation.getStartDateTime(),
                reservation.getEndDateTime(),
                LocalDateTime.now())) {
            throw new RuntimeException("Selected parking spot is already reserved for the selected time range");
        }
        reservation.calculateTotalPrice();
        // set reservation status to Pending_Payment and set hold expiration time to 10 minutes from now
        reservation.setReservationStatus(ReservationStatus.Pending_Payment);
        reservation.setHoldExpiresAt(LocalDateTime.now().plusMinutes(10));
        return reservationRepository.save(reservation);
    }

    @Transactional
    public String initiateReservationPayment(Integer reservationId, Authentication authentication) throws Exception {
        Reservation reservation = reservationRepository.findById(reservationId).orElseThrow(() -> new RuntimeException("Reservation Not Found With Id: " + reservationId));
        RegistredUser user = registredUserRepository.findByUsername(authentication.getName()).orElseThrow(() -> new RuntimeException("Registered user not found"));

        if (!user.equals(reservation.getRegistredUser())) {
            //throw new UnAuthorisedException("Reservation Does Not Belong To This User With Id: " + user.getId());
            throw new Exception("Reservation Does Not Belong To This User With Id: " + user.getId());

        }

        // if (hasReservationExpired(reservation.getCreatedAt())) {
        //     inventoryRepository.expireReservation(reservation.getParkingSpot().getId(),
        //             reservation.getStartDateTime(),
        //             reservation.getEndDateTime(),
        //             reservation.getNumberOfHours());
        //     reservation.setReservationStatus(ReservationStatus.EXPIRED);
        //     reservationRepository.save(reservation);
        //     throw new ReservationExpiredException("Reservation Has Been Already Expired");
        // }

        String sessionUrl = getCheckoutSession(reservation, frontendUrl + "/payment/success", frontendUrl + "/payment/failure", authentication);
        reservation.setReservationStatus(ReservationStatus.Pending_Payment);
        reservationRepository.save(reservation);

        return sessionUrl;
    }

    @Transactional
    public Reservation cancelReservation(Integer reservationId, Authentication authentication) throws StripeException {
        Reservation reservation = reservationRepository.findById(reservationId) .orElseThrow(() -> new IllegalArgumentException("Reservation not found"));

        RegistredUser user = registredUserRepository.findByUsername(authentication.getName()).orElseThrow(() -> new IllegalArgumentException("Registered user not found"));

        if (!user.getId().equals(reservation.getRegistredUser().getId())) {
            throw new SecurityException("Reservation does not belong to the authenticated user");
        }

        if (reservation.getReservationStatus() != ReservationStatus.Confirmed) {
            throw new IllegalStateException("Only confirmed reservations can be cancelled");
        }

        Payment payment = paymentRepository.findByReservationId(reservationId).orElseThrow(() -> new IllegalStateException("Payment not found for reservation"));

        if (payment.getStatus() != PaymentStatus.Succeeded) {
            throw new IllegalStateException("Only successfully paid reservations can be refunded");
        }

        if (payment.getPaymentSessionId() == null || payment.getPaymentSessionId().isBlank()) {
            throw new IllegalStateException("Payment does not have a Stripe session identifier");
        }

        // Stripe refunds always return funds to the original payment method.
        Session session = Session.retrieve(payment.getPaymentSessionId());
        String paymentIntentId = session.getPaymentIntent();
        if (paymentIntentId == null || paymentIntentId.isBlank()) {
            throw new IllegalStateException("Stripe payment intent not found");
        }

        RefundCreateParams refundParams = RefundCreateParams.builder().setPaymentIntent(paymentIntentId).build();
        Refund.create(refundParams);

        payment.setStatus(PaymentStatus.Refund_Pending);
        reservation.setReservationStatus(ReservationStatus.Cancelled);
        paymentRepository.save(payment);
        return reservationRepository.save(reservation);
    }

    public String getCheckoutSession(Reservation reservation, String successUrl, String failureUrl, Authentication authentication) throws Exception {
        // log.info("Creating session for reservation with Id: {}", reservation.getId());
        
        RegistredUser user = registredUserRepository.findByUsername(authentication.getName()).orElseThrow(() -> new RuntimeException("Registered user not found"));
        try {
            String stripeCustomerId = user.getStripeCustomerId();
            // If customer does not exist, create a new customer in Stripe and save the customer ID to the user
            if (stripeCustomerId == null || stripeCustomerId.isBlank()) {
                CustomerCreateParams customerParams = CustomerCreateParams.builder()
                        .setName(user.getFname() + " " + user.getLname())
                        .setEmail(user.getEmail())
                        .build();
                Customer customer = Customer.create(customerParams);
                stripeCustomerId = customer.getId();
                user.setStripeCustomerId(stripeCustomerId);
                registredUserRepository.save(user);
            }

            SessionCreateParams sessionParams = SessionCreateParams.builder()
                    .setMode(SessionCreateParams.Mode.PAYMENT)
                    .setBillingAddressCollection(SessionCreateParams.BillingAddressCollection.REQUIRED)
                    .setCustomer(stripeCustomerId)
                    .setSuccessUrl(successUrl)
                    .setCancelUrl(failureUrl)
                    .setPaymentIntentData(
                            SessionCreateParams.PaymentIntentData.builder()
                                    .putMetadata("reservationId", String.valueOf(reservation.getId()))
                                    .build()
                    )
                    .addLineItem(
                            SessionCreateParams.LineItem.builder()
                                    .setQuantity(reservation.getNumberOfHours())
                                    .setPriceData(
                                            SessionCreateParams.LineItem.PriceData.builder()
                                                    .setCurrency("eur")
                                                    // Stripe multiplies unit_amount by quantity. Pass the hourly rate here,
                                                    // because quantity already contains the billable number of hours.
                                                    .setUnitAmount(reservation.getParkingSpot().getParkingFacility().getHourlyRate()
                                                            .multiply(BigDecimal.valueOf(100))
                                                            .longValueExact())
                                                    .setProductData(
                                                            SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                                                    .setName(reservation.getParkingSpot().getName())
                                                                    .setDescription("Reservation ID: " + reservation.getId())
                                                                    .build()
                                                    )
                                                    .build()
                                    )
                                    .build()
                    )
                    .build();

            Session session = Session.create(sessionParams);

            Payment payment = new Payment(reservation.getTotalPrice(), PaymentStatus.Pending, reservation);
            payment.setPaymentSessionId(session.getId());
            paymentRepository.save(payment);

            // log.info("Session created successfully for reservation with Id: {}", reservation.getId());
            return session.getUrl();
        } catch (StripeException e) {
            throw new RuntimeException("Failed to create Stripe session", e);
        }
    }
    
    @Transactional
    public void capturePayment(Event event) {
        if ("checkout.session.completed".equals(event.getType())) {

            Session session = (Session) event.getDataObjectDeserializer().getObject().orElse(null);
            if (session == null){
                log.error("Failed to deserialize checkout session from event: {}", event.getId());
                return;
            }

            String sessionId = session.getId();
            Payment payment = paymentRepository.findByPaymentSessionId(sessionId).orElseThrow(() -> new RuntimeException("Payment not found for session Id: " + sessionId));
            Reservation reservation = payment.getReservation();
            // If the reservation is already confirmed we do not proceed with confirming the payment
            // Ensuring idempotency in case of duplicate events from Stripe
            if (reservation.getReservationStatus() == ReservationStatus.Confirmed) {
                return;
            }
            // If the reservation hold has expired, we do not proceed with confirming the payment
            if (reservation.getHoldExpiresAt() != null && reservation.getHoldExpiresAt().isBefore(LocalDateTime.now())) {
                log.warn("Payment completed after reservation hold expired: {}", reservation.getId());
                // The user must be refunded, and the reservation should be marked as expired. This is a business decision that needs to be handled appropriately.
                return;
            }
            payment.setStatus(PaymentStatus.Succeeded);
            payment.setPaymentIntentId(session.getPaymentIntent());
            paymentRepository.save(payment);

            reservation.setReservationStatus(ReservationStatus.Confirmed);
            reservationRepository.save(reservation);

            log.info("Successfully confirmed the reservation for Reservation Id: {}", reservation.getId());
        }
        // Handle the case where the stripe checkout session has expired 
        // because the user never completed the payment in time.
        // We mark the payment as failed and the reservation as expired.
        else if ("checkout.session.expired".equals(event.getType())) {
            Session session = (Session) event.getDataObjectDeserializer().getObject().orElse(null);
            if (session == null) {
                log.error("Failed to deserialize expired checkout session from event: {}", event.getId());
                return;
            }

            paymentRepository.findByPaymentSessionId(session.getId()).ifPresent(payment -> {
                payment.setStatus(PaymentStatus.Failed);
                paymentRepository.save(payment);

                Reservation reservation = payment.getReservation();
                if (reservation.getReservationStatus() == ReservationStatus.Pending_Payment) {
                    reservation.setReservationStatus(ReservationStatus.Expired);
                    reservationRepository.save(reservation);
                }
            });
        }
        else if ("payment_intent.payment_failed".equals(event.getType())) {
            
            PaymentIntent paymentIntent = (PaymentIntent) event.getDataObjectDeserializer().getObject().orElse(null);
            if (paymentIntent == null){
                log.error("Failed to deserialize payment intent from event: {}", event.getId());
                return;
            }

            String reservationId = paymentIntent.getMetadata().get("reservationId");
            if (reservationId == null) {
                log.error("Failed payment intent has no reservation metadata: {}", paymentIntent.getId());
                return;
            }
            // Find the payment by reservation ID and update its status to Failed
            Payment payment = paymentRepository.findByReservationId(Integer.valueOf(reservationId)).orElseThrow(() -> new RuntimeException("Payment not found for reservation Id: " + reservationId));
            payment.setStatus(PaymentStatus.Failed);
            paymentRepository.save(payment);
            payment.getReservation().setReservationStatus(ReservationStatus.Expired);
            reservationRepository.save(payment.getReservation());

            log.info("Payment failed for Reservation Id: {}", reservationId);
        }
        else if ("refund.created".equals(event.getType())|| "refund.updated".equals(event.getType())|| "refund.failed".equals(event.getType())) {
            Refund refund = (Refund) event.getDataObjectDeserializer().getObject().orElse(null);
            if (refund == null) {
                log.error("Failed to deserialize refund from event: {}", event.getId());
                return;
            }
            String paymentIntentId = refund.getPaymentIntent();
            if (paymentIntentId == null || paymentIntentId.isBlank()) {
                log.error("Refund {} has no payment intent", refund.getId());
                return;
            }
            Payment payment = paymentRepository.findByPaymentIntentId(paymentIntentId).orElseThrow(() -> new RuntimeException("Payment not found for payment intent: " + paymentIntentId));
            String refundStatus = refund.getStatus();
            if ("succeeded".equalsIgnoreCase(refundStatus)) {
                payment.setStatus(PaymentStatus.Refunded);
            } else if ("failed".equalsIgnoreCase(refundStatus) || "canceled".equalsIgnoreCase(refundStatus)) {
                payment.setStatus(PaymentStatus.Refund_Failed);
            } else {
                payment.setStatus(PaymentStatus.Refund_Pending);
            }
            paymentRepository.save(payment);
        }
        else{
            log.warn("Unhandled event type: {}", event.getType());
        }
    }

    @Scheduled(fixedRate = 60_000)
    @Transactional
    // This method will run every minute to expire pending reservations that have passed their hold expiration time
    public void expirePendingReservations() {
        List<Reservation> expiredReservations = reservationRepository.findByReservationStatusAndHoldExpiresAtBefore(ReservationStatus.Pending_Payment,LocalDateTime.now());
        for (Reservation reservation : expiredReservations) {
            reservation.setReservationStatus(ReservationStatus.Expired);
        }
        if (!expiredReservations.isEmpty()) {
            reservationRepository.saveAll(expiredReservations);
        }
    }
}
