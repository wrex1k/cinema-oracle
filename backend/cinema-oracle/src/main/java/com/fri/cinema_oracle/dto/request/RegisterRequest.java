package com.fri.cinema_oracle.dto.request;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnore;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record RegisterRequest(
        @NotBlank(message = "First name is required")
        String firstName,

        @NotBlank(message = "Last name is required")
        String lastName,

        @NotBlank(message = "Email is required")
        @Email(message = "Email must have a valid format")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 8, message = "Password must contain at least 8 characters")
        String password,

        @NotNull(message = "Birth date is required")
        @Past(message = "Birth date must be in the past")
        @JsonFormat(pattern = "uuuu-M-d")
        LocalDate birthDate
) {
        @Schema(hidden = true)
        @JsonIgnore
        @AssertTrue(message = "You must be at least 15 years old")
        public boolean isOldEnough() {
                return birthDate == null || !birthDate.isAfter(LocalDate.now().minusYears(15));
        }
}