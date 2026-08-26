package com.geover.parking.entity;

import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
public class RegistredUser extends User {

    public RegistredUser(String fname, String lname, String email) {
        super(fname, lname, email);
    }
}
