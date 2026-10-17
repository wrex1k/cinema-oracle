package com.fri.cinema_oracle.controller;

import com.fri.cinema_oracle.dto.response.ReviewResponse;
import com.fri.cinema_oracle.service.ReviewService;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/movies/{movieId}/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping
    public List<ReviewResponse> findAll(
            @PathVariable Long movieId,
            Pageable pageable
    ) {
        return reviewService.findAll(movieId, pageable);
    }
}