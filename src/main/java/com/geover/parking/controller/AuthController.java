package com.geover.parking.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.HttpStatus;

import com.geover.parking.dto.LoginRequest;
import com.geover.parking.dto.LoginResponse;
import com.geover.parking.dto.RegistredUserRequest;
import com.geover.parking.dto.RegistredUserResponse;
import com.geover.parking.entity.RegistredUser;
import com.geover.parking.mapper.RegistredUserMapper;
import com.geover.parking.service.AuthService;
import com.geover.parking.service.RegistredUserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {


    private final RegistredUserService registredUserService;
    private final RegistredUserMapper registredUserMapper;
    private final AuthService authService;

    public AuthController(RegistredUserService registredUserService, RegistredUserMapper registredUserMapper, AuthService authService) {
        this.registredUserService = registredUserService;
        this.registredUserMapper = registredUserMapper;
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public RegistredUserResponse registerUser(@Valid @RequestBody RegistredUserRequest request) {
        RegistredUser savedRegistredUser = registredUserService.createRegistredUser(request);
        return registredUserMapper.toResponse(savedRegistredUser);
    }

    @PostMapping("/login")
    @ResponseStatus(HttpStatus.OK)
    public LoginResponse loginUser(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/logout")  
    @ResponseStatus(HttpStatus.CREATED)
    public RegistredUserResponse logoutUser(@Valid @RequestBody RegistredUserRequest request) {
        RegistredUser savedRegistredUser = registredUserService.createRegistredUser(request);
        return registredUserMapper.toResponse(savedRegistredUser);
    }


}
