package com.example;

import com.example.model.Role;
import com.example.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {
  @Bean
  CommandLineRunner ensureAdmin(UserRepository users, PasswordEncoder passwordEncoder) {
    return args -> users.findByUsernameIgnoreCase("admin").ifPresent(admin -> {
      admin.setRole(Role.ADMIN);
      admin.setPasswordHash(passwordEncoder.encode("admin123"));
      users.save(admin);
    });
  }
}
