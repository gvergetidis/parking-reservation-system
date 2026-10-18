package com.geover.parking.service;

import java.util.Collection;
import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.geover.parking.repository.RegistredUserRepository;
import com.geover.parking.dto.RegistredUserRequest;
import com.geover.parking.dto.RegistredUserResponse;
import com.geover.parking.entity.RegistredUser;
import com.geover.parking.mapper.RegistredUserMapper;


@Service
public class RegistredUserService {
    private final RegistredUserRepository registredUserRepository;
    private final RegistredUserMapper registredUserMapper;
    private final PasswordEncoder passwordEncoder;

    public RegistredUserService(RegistredUserRepository registredUserRepository,
            RegistredUserMapper registredUserMapper, PasswordEncoder passwordEncoder) {
        this.registredUserRepository = registredUserRepository;
        this.registredUserMapper = registredUserMapper;
        this.passwordEncoder = passwordEncoder;
    }

    public RegistredUser createRegistredUser(RegistredUserRequest request) {
        //check if username already exists
        // if (registredUserRepository.findByUsername(request.getUsername()) != null) {
        //     throw new IllegalArgumentException("Username already exists");
        // }
        RegistredUser registredUser = registredUserMapper.toEntity(request);
        String encodedPassword = passwordEncoder.encode(request.getPassword());
        registredUser.setPassword(encodedPassword);
        return registredUserRepository.save(registredUser);
    }

	public List<RegistredUser> getAllRegistredUsers() {
        return registredUserRepository.findAll().stream()
                .toList();
    }
}