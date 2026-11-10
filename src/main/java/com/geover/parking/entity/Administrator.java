package com.geover.parking.entity;

import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
public class Administrator extends User {

    public Administrator(String fname, String lname, String email, String username, String password) {
        super(fname, lname, email, username, password, Role.ADMIN);
    }
}
