package com.fri.cinema_oracle.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ScreeningResponse(
        Long screeningId,
        Long movieId,
        String movieTitle,
        LocalDateTime startTime,
        LocalDateTime endTime,
        String auditoriumName,
        BigDecimal price
) {
}