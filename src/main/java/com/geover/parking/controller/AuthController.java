package com.geover.parking.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.geover.parking.dto.LoginRequest;
import com.geover.parking.dto.RegistredUserRequest;
import com.geover.parking.entity.RegistredUser;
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

    public AuthController(AuthenticationManager authenticationManager, RegistredUserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtils, RegistredUserService registredUserService) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
        this.registredUserService = registredUserService;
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
    













    // private final RegistredUserService registredUserService;
    // private final RegistredUserMapper registredUserMapper;
    // private final AuthService authService;

    // public AuthController(RegistredUserService registredUserService, RegistredUserMapper registredUserMapper, AuthService authService) {
    //     this.registredUserService = registredUserService;
    //     this.registredUserMapper = registredUserMapper;
    //     this.authService = authService;
    // }

    // @PostMapping("/register")
    // @ResponseStatus(HttpStatus.CREATED)
    // public RegistredUserResponse registerUser(@Valid @RequestBody RegistredUserRequest request) {
    //     RegistredUser savedRegistredUser = registredUserService.createRegistredUser(request);
    //     return registredUserMapper.toResponse(savedRegistredUser);
    // }

    // @PostMapping("/login")
    // @ResponseStatus(HttpStatus.OK)
    // public LoginResponse loginUser(@Valid @RequestBody LoginRequest request) {
    //     return authService.login(request);
    // }

    // @PostMapping("/logout")  
    // @ResponseStatus(HttpStatus.CREATED)
    // public RegistredUserResponse logoutUser(@Valid @RequestBody RegistredUserRequest request) {
    //     RegistredUser savedRegistredUser = registredUserService.createRegistredUser(request);
    //     return registredUserMapper.toResponse(savedRegistredUser);
    // }


}


// eyJhbGciOiJIUzI1NiJ9
// .eyJzdWIiOiJndjExMSIsImlhdCI6MTc5MjY3NDA5MSwiZXhwIjoxNzkyNjc3NjkxfQ
// .vLqCiUs3ZYkVMCjMQsMOMcrRT8mJ_Tr_UCZ19C2AhiQ