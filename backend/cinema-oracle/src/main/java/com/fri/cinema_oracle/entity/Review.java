package com.fri.cinema_oracle.entity;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class Review {
    private Long reviewId;
    private Long movieId;
    private Long customerId;
    private String reviewerName;
    private Double rating;
    private String text;
    private LocalDateTime reviewDate;

    public Review() {
    }

    public Review(
            Long reviewId,
            Long movieId,
            Long customerId,
            String reviewerName,
            Double rating,
            String text,
            LocalDateTime reviewDate
    ) {
        this.reviewId = reviewId;
        this.movieId = movieId;
        this.customerId = customerId;
        this.reviewerName = reviewerName;
        this.rating = rating;
        this.text = text;
        this.reviewDate = reviewDate;
    }
}
