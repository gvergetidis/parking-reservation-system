package com.geover.parking.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.geover.parking.entity.Administrator;

public interface AdministratorRepository extends JpaRepository<Administrator, Integer> {
}
