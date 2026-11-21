package com.geover.parking.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.geover.parking.dto.LoginRequest;
import com.geover.parking.dto.RegistredUserRequest;
import com.geover.parking.entity.RegistredUser;
import com.geover.parking.entity.User;
import com.geover.parking.dto.CurrentUserResponse;
import com.geover.parking.repository.UserRepository;
import com.geover.parking.repository.RegistredUserRepository;
import com.geover.parking.security.JwtUtil;
import com.geover.parking.service.RegistredUserService;


import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private AuthenticationManager authenticationManager;
    private RegistredUserRepository userRepository;
    private PasswordEncoder passwordEncoder;
    private JwtUtil jwtUtils;
    private final RegistredUserService registredUserService;
    private final UserRepository userRepositoryByUsername;

    public AuthController(AuthenticationManager authenticationManager, RegistredUserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtils, RegistredUserService registredUserService, UserRepository userRepositoryByUsername) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
        this.registredUserService = registredUserService;
        this.userRepositoryByUsername = userRepositoryByUsername;
    }

    @GetMapping("/me")
    public CurrentUserResponse currentUser(@AuthenticationPrincipal UserDetails principal) {
        User user = userRepositoryByUsername.findByUsername(principal.getUsername()).orElseThrow();
        return new CurrentUserResponse(user.getId(), user.getUsername(), user.getEmail(), user.getFname(), user.getLname(), user.getRole().name());
    }

    @PostMapping("/signin")
    public String authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
            new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(
                loginRequest.getUsername(),
                loginRequest.getPassword()
            )
        );

        final UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        return jwtUtils.generateToken(userDetails.getUsername());
    }

    @PostMapping("/signup")
    public RegistredUser registerUser(@Valid @RequestBody RegistredUserRequest registredUserRequest) {
        if (userRepository.existsByUsername(registredUserRequest.getUsername())) {
            return null; 
        }
        registredUserRequest.setPassword(passwordEncoder.encode(registredUserRequest.getPassword()));
        return registredUserService.createRegistredUser(registredUserRequest);
    }
}
