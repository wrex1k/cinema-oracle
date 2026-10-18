package com.fri.cinema_oracle.dto.response;

public record AuthResponse(
        String token,
        UserResponse userResponse
) {
}