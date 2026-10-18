package com.fri.cinema_oracle.entity;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class Review {
    private Long reviewId;
    private Long movieId;
    private Long userId;
    private String reviewerName;
    private Integer rating;
    private String text;
    private LocalDateTime reviewDate;

    public Review() {
    }

    public Review(
            Long reviewId,
            Long movieId,
            Long userId,
            String reviewerName,
            Integer rating,
            String text,
            LocalDateTime reviewDate
    ) {
        this.reviewId = reviewId;
        this.movieId = movieId;
        this.userId = userId;
        this.reviewerName = reviewerName;
        this.rating = rating;
        this.text = text;
        this.reviewDate = reviewDate;
    }
}
