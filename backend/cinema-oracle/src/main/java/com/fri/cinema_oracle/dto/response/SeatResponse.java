package com.fri.cinema_oracle.dto.response;

public record SeatResponse(
        Long seatId,
        Long auditoriumId,
        Integer rowNumber,
        Integer seatNumber
    ) {
}
