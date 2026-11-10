package com.geover.parking.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.geover.parking.entity.Role;
import com.geover.parking.entity.User;
import com.geover.parking.repository.UserRepository;

@Configuration
public class AdminInitializer {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.username}")
    private String adminUsername;

    @Value("${app.admin.password}")
    private String adminPassword;

    public AdminInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Bean
    CommandLineRunner createInitialAdmin() {
        return args -> {
            if (!userRepository.existsByUsername(adminUsername)) {
                User admin = new User(
                        "System",
                        "Administrator",
                        "admin@example.com",
                        adminUsername,
                        passwordEncoder.encode(adminPassword)
                        ,Role.ADMIN
                    );
                userRepository.save(admin);

                System.out.println("Initial administrator created.");
            }
        };
    }
}