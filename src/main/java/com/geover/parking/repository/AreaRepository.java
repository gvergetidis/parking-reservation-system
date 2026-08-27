package com.geover.parking.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.geover.parking.entity.Area;

public interface AreaRepository extends JpaRepository<Area, Integer> {
}
