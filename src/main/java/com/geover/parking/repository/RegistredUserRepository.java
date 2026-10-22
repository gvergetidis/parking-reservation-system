package com.geover.parking.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.geover.parking.entity.RegistredUser;
import com.geover.parking.entity.User;

public interface RegistredUserRepository extends JpaRepository<RegistredUser, Integer> {
    User findByUsername(String username);
    Boolean existsByUsername(String username);
}
