package com.geover.parking.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.HttpStatus;


import com.geover.parking.dto.RegistredUserRequest;
import com.geover.parking.dto.RegistredUserResponse;
import com.geover.parking.entity.RegistredUser;
import com.geover.parking.mapper.RegistredUserMapper;
import com.geover.parking.service.RegistredUserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/RegistredUsers")
public class RegistredUserController {


    private final RegistredUserService registredUserService;
    private final RegistredUserMapper registredUserMapper;

    public RegistredUserController(RegistredUserService registredUserService, RegistredUserMapper registredUserMapper) {
        this.registredUserService = registredUserService;
        this.registredUserMapper = registredUserMapper;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RegistredUserResponse createRegistredUser(@Valid @RequestBody RegistredUserRequest request) {
        RegistredUser savedRegistredUser = registredUserService.createRegistredUser(request);
        return registredUserMapper.toResponse(savedRegistredUser);
    }
}
