package com.geover.parking.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import java.util.List;
import java.util.stream.Collectors;

import com.geover.parking.dto.AreaRequest;
import com.geover.parking.dto.AreaResponse;
import com.geover.parking.entity.Area;
import com.geover.parking.mapper.AreaMapper;
import com.geover.parking.service.AreaService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/areas")
public class AreaController {

    private final AreaService areaService;
    private final AreaMapper areaMapper;

    public AreaController(AreaService areaService, AreaMapper areaMapper) {
        this.areaService = areaService;
        this.areaMapper = areaMapper;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AreaResponse createArea(@Valid @RequestBody AreaRequest request) {
        Area savedArea = areaService.createArea(request);
        return areaMapper.toResponse(savedArea);
    }

    @GetMapping
    public List<AreaResponse> getAreas() {
        return areaService.getAllAreas().stream().map(areaMapper::toResponse).collect(Collectors.toList());
    }
}
