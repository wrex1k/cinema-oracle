
package com.fri.cinema_oracle.controller;

import com.fri.cinema_oracle.dto.request.LoginRequest;
import com.fri.cinema_oracle.dto.request.RegisterRequest;
import com.fri.cinema_oracle.dto.response.AuthResponse;
import com.fri.cinema_oracle.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        return ResponseEntity.ok(
                authService.register(
                        request.firstName(),
                        request.lastName(),
                        request.email(),
                        request.password()
                )
        );
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request) {

        return ResponseEntity.ok(
                authService.login(request.email(), request.password())
        );
    }
}
