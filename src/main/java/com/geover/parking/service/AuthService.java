// package com.geover.parking.service;

// import org.springframework.security.crypto.password.PasswordEncoder;
// import org.springframework.stereotype.Service;

// import com.geover.parking.dto.LoginRequest;
// import com.geover.parking.dto.LoginResponse;
// import com.geover.parking.entity.RegistredUser;
// import com.geover.parking.repository.RegistredUserRepository;

// @Service
// public class AuthService {
//     private final RegistredUserRepository registredUserRepository;
//     private final PasswordEncoder passwordEncoder;

//     public AuthService(RegistredUserRepository registredUserRepository, PasswordEncoder passwordEncoder) {
//         this.registredUserRepository = registredUserRepository;
//         this.passwordEncoder = passwordEncoder;
//     }


//     private boolean authenticate(LoginRequest loginRequest) {
//         RegistredUser user = registredUserRepository.findByUsername(loginRequest.getUsername());
//         if (user != null && passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
//             return true; // Login successful
//         }
//         return false; // Login failed
//     }
    
//     public LoginResponse login(LoginRequest loginRequest) {
//         boolean isAuthenticated = authenticate(loginRequest);
//         LoginResponse response = new LoginResponse();
//         if (isAuthenticated) {
//             String token = Jwts.builder()
//             .subject(user.getEmail())
//             .claim("role", "USER")
//             .issuedAt(new Date())
//             .expiration(new Date(System.currentTimeMillis() + 15 * 60 * 1000))
//             .signWith(secretKey)
//             .compact();
//         } else {
//             // Set failure response
//         }
//         return response;
//     }
// }
