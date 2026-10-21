package com.fri.cinema_oracle.dto.request;

import java.time.LocalDate;

public record UpdateUserRequest(
        String firstName,
        String lastName,
        LocalDate birthDate
) {
}
