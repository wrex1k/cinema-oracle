package com.fri.cinema_oracle.dto.response;

public record AuthResponse(
        String token,
        Long userId,
        String email,
        String firstName,
        String lastName
) {
}