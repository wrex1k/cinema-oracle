package com.fri.cinema_oracle.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateReviewRequest(
        @NotNull
        @DecimalMin(value = "1.0", message = "Rating must be at least 1")
        @DecimalMax(value = "5.0", message = "Rating must be at most 5")
        Integer rating,

        @NotBlank(message = "Review text must not be blank")
        @Size(max = 1000, message = "Review text must not exceed 1000 characters")
        String text
) {
}