package com.geover.parking.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.geover.parking.entity.User;

public interface UserRepository extends JpaRepository<User, Integer> {
}
