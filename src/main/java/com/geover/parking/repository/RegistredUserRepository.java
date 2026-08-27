package com.geover.parking.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.geover.parking.entity.RegistredUser;

public interface RegistredUserRepository extends JpaRepository<RegistredUser, Integer> {
}
