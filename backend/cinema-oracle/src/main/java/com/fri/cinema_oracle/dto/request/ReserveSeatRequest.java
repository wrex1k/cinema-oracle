package com.fri.cinema_oracle.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ReserveSeatRequest(
        @NotNull(message = "Row number is required")
        @Min(value = 1, message = "Row number must be at least 1")
        Integer rowNumber,

        @NotNull(message = "Seat number is required")
        @Min(value = 1, message = "Seat number must be at least 1")
        Integer seatNumber
) {
}