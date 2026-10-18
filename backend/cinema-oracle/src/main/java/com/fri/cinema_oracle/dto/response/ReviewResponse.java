package com.fri.cinema_oracle.dto.response;

import java.time.LocalDateTime;

public record ReviewResponse(
        Long reviewId,
        String reviewerName,
        Integer rating,
        String text,
        LocalDateTime reviewDate
) {
}