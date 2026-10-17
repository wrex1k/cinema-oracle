package com.fri.cinema_oracle.dto.response;

import java.time.LocalDateTime;

public record MovieResponse(
        Long movieId,
        String title,
        String description,
        LocalDateTime releaseDate,
        Integer durationMinutes,
        byte[] poster,
        Double averageRating
) {
}