package com.geover.parking.mapper;

import org.mapstruct.Mapper;
import com.geover.parking.dto.RegistredUserRequest;
import com.geover.parking.dto.RegistredUserResponse;
import com.geover.parking.entity.RegistredUser;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(
    componentModel = "spring",
    unmappedTargetPolicy = ReportingPolicy.ERROR
)
public interface RegistredUserMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target= "vehicles", ignore = true)
    @Mapping(target = "fname", source = "fname")
    @Mapping(target = "lname", source = "lname")
    @Mapping(target = "email", source = "email")
    @Mapping(target = "username", source = "username")
    @Mapping(target = "password", source = "password")
    @Mapping(target = "role", ignore = true)
    @Mapping(target = "stripeCustomerId", ignore = true)
    RegistredUser toEntity(RegistredUserRequest request);

    @Mapping(target = "id", source = "id")
    @Mapping(target = "fname", source = "fname")
    @Mapping(target = "lname", source = "lname")
    @Mapping(target = "email", source = "email")
    @Mapping(target = "username", source = "username")
    RegistredUserResponse toResponse(RegistredUser registredUser);
}
