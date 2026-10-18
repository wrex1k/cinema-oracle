package com.fri.cinema_oracle.dto.request;

public record ReserveSeatRequest(
    Integer rowNumber,
    Integer seatNumber
) {
}
