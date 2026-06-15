package com.example.model;

import com.example.model.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {
  public record RegisterRequest(
      @NotBlank @Size(min = 3, max = 80) String username,
      String email,
      @NotBlank @Size(min = 4, max = 100) String password) {}
  public record LoginRequest(@NotBlank String username, @NotBlank String password) {}
  public record UserResponse(Long id, String username, String email, Role role, String createdAt) {}
  public record AuthResponse(String token, UserResponse user) {}
}
