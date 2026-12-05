package com.geover.parking.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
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
                                    .setQuantity(Long.valueOf(1)) //Long.valueOf(reservation.getNumberOfHours())
                                    .setPriceData(
                                            SessionCreateParams.LineItem.PriceData.builder()
                                                    .setCurrency("eur")
                                                    // .setUnitAmount(reservation.getAmount().multiply(BigDecimal.valueOf(100)).longValue())
                                                    .setUnitAmount(Long.valueOf((long) (reservation.getTotalPrice() * 100))) // Convert to cents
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
            payment.setStatus(PaymentStatus.Succeeded);
            paymentRepository.save(payment);

            Reservation reservation = payment.getReservation();
            reservation.setReservationStatus(ReservationStatus.Confirmed);
            reservationRepository.save(reservation);

            //TODO: Check parking spot locking mechanism

            log.info("Successfully confirmed the reservation for Reservation Id: {}", reservation.getId());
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
            Payment payment = paymentRepository.findByReservationId(reservationId).orElseThrow(() -> new RuntimeException("Payment not found for reservation Id: " + reservationId));
            payment.setStatus(PaymentStatus.Failed);
            paymentRepository.save(payment);

            log.info("Payment failed for Reservation Id: {}", reservationId);
        }
        // else if ("checkout.session.async_payment_succeeded".equals(event.getType())) {
        //     // Handle asynchronous payment success
        // }
        // else if ("checkout.session.async_payment_failed".equals(event.getType())) {
        //     // Handle asynchronous payment failure
        // }
        else{
            log.warn("Unhandled event type: {}", event.getType());
        }
    }
}
