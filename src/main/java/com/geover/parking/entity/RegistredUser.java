package com.geover.parking.entity;

import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.Entity;
import jakarta.persistence.OneToMany;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
public class RegistredUser extends User {

    @OneToMany(mappedBy = "registredUser")
    private List<Vehicle> vehicles = new ArrayList<>();

    public RegistredUser(String fname, String lname, String email, String username, String password ) {
        super(fname, lname, email, username, password, Role.USER);
    }

    public void addVehicle(Vehicle vehicle){
        this.vehicles.add(vehicle);
        vehicle.setRegistredUser(this);
    }
}
