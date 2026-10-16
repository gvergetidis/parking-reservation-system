package com.geover.parking.service;

import java.util.Collection;
import java.util.List;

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

    public RegistredUserService(RegistredUserRepository registredUserRepository,
            RegistredUserMapper registredUserMapper) {
        this.registredUserRepository = registredUserRepository;
        this.registredUserMapper = registredUserMapper;
    }

    public RegistredUser createRegistredUser(RegistredUserRequest request) {
        RegistredUser registredUser = registredUserMapper.toEntity(request);
        return registredUserRepository.save(registredUser);
    }

	public List<RegistredUser> getAllRegistredUsers() {
        return registredUserRepository.findAll().stream()
                .toList();
    }
}