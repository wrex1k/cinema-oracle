package com.fri.cinema_oracle.dto.response;

import java.time.LocalDateTime;

public record ReviewResponse(
        Long reviewId,
        Long movieId,
        Long userId,
        String reviewerName,
        Integer rating,
        String text,
        LocalDateTime reviewDate
) {
}