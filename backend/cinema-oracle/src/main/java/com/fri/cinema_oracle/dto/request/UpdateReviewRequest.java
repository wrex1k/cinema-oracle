package com.fri.cinema_oracle.dto.request;

public record UpdateReviewRequest(
        Integer rating,
        String text
) {
}