package com.geover.parking.service;

import org.springframework.stereotype.Service;

import com.geover.parking.dto.AreaRequest;
import com.geover.parking.entity.Area;
import com.geover.parking.mapper.AreaMapper;
import com.geover.parking.repository.AreaRepository;
import java.util.List;

@Service
public class AreaService {

    private final AreaRepository areaRepository;
    private final AreaMapper areaMapper;

    public AreaService(AreaRepository areaRepository, AreaMapper areaMapper) {
        this.areaRepository = areaRepository;
        this.areaMapper = areaMapper;
    }

    public Area createArea(AreaRequest request) {
        Area area = areaMapper.toEntity(request);
        return areaRepository.save(area);
    }

    public List<Area> getAllAreas() {
        return areaRepository.findAll();
    }
}
