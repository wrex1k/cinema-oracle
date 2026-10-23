package com.fri.cinema_oracle.dto.response;

import java.time.LocalDate;

public record UserResponse(
        String firstName,
        String lastName,
        String email,
        LocalDate birthDate
) {
}
