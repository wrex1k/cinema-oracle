package com.fri.cinema_oracle.dto.response;

import java.time.LocalDateTime;

public record ReviewResponse(
        Long reviewId,
        Long movieId,
        Long customerId,
        String reviewerName,
        Double rating,
        String text,
        LocalDateTime reviewDate
) {
}