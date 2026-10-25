package com.geover.parking.service;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.geover.parking.entity.User;
import com.geover.parking.repository.RegistredUserRepository;
import com.geover.parking.repository.UserRepository;

@Service 
public class CustomUserDetailsService implements org.springframework.security.core.userdetails.UserDetailsService {
    private RegistredUserRepository userRepository;

    public CustomUserDetailsService(RegistredUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) {
            throw new UsernameNotFoundException("User not found with username: " + username);
        }
        return org.springframework.security.core.userdetails.User.builder()
                .username(user.getUsername())
                .password(user.getPassword())
                .roles("USER") // You can set roles based on your application's requirements
                .build();
    }
}
