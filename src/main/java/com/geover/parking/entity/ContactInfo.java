package com.geover.parking.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Embeddable
@Getter @Setter @NoArgsConstructor
public class ContactInfo {
    
    @NotNull
    @Column(name="telephone",nullable = false)
    private String telephone;

    @Email
    @Column(name = "email",nullable = false)
    private String email;

    public ContactInfo(String telephone, String email){
        this.telephone = telephone;
        this.email = email;
    }
}
