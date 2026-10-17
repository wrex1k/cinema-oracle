package com.fri.cinema_oracle.mapper;

import com.fri.cinema_oracle.dto.response.ReviewResponse;
import com.fri.cinema_oracle.entity.Review;

public class ReviewMapper {

    public static ReviewResponse toResponse(Review review) {
        return new ReviewResponse(
                review.getReviewId(),
                review.getMovieId(),
                review.getCustomerId(),
                review.getReviewerName(),
                review.getRating(),
                review.getText(),
                review.getReviewDate()
        );
    }
}