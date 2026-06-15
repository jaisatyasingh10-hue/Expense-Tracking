package com.example.controller;

import com.example.model.User;
import com.example.model.AuthDtos.AuthResponse;
import com.example.model.AuthDtos.LoginRequest;
import com.example.model.AuthDtos.RegisterRequest;
import com.example.service.JWTService;
import com.example.service.MappingService;
import com.example.service.UsersService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private final UsersService usersService;
  private final JWTService jwtService;
  private final MappingService mapper;

  public AuthController(UsersService usersService, JWTService jwtService, MappingService mapper) {
    this.usersService = usersService;
    this.jwtService = jwtService;
    this.mapper = mapper;
  }

  @PostMapping("/register")
  public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
    User user = usersService.register(request.username(), request.email(), request.password());
    return new AuthResponse(jwtService.generate(user), mapper.user(user));
  }

  @PostMapping("/login")
  public AuthResponse login(@Valid @RequestBody LoginRequest request) {
    User user = usersService.login(request.username(), request.password());
    return new AuthResponse(jwtService.generate(user), mapper.user(user));
  }
}
