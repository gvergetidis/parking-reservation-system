package com.geover.parking.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.geover.parking.entity.RegistredUser;

public interface RegistredUserRepository extends JpaRepository<RegistredUser, Integer> {
    Optional<RegistredUser> findByUsername(String username);
    Boolean existsByUsername(String username);
}
