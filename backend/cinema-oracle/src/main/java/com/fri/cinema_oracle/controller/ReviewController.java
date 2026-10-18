
package com.fri.cinema_oracle.controller;

import com.fri.cinema_oracle.dto.request.CreateReviewRequest;
import com.fri.cinema_oracle.dto.request.UpdateReviewRequest;
import com.fri.cinema_oracle.dto.response.ReviewResponse;
import com.fri.cinema_oracle.security.CustomUserDetails;
import com.fri.cinema_oracle.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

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

    @PostMapping
    public ResponseEntity<ReviewResponse> create(
            @PathVariable Long movieId,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CreateReviewRequest request
    ) {
        ReviewResponse response = reviewService.create(
                movieId,
                userDetails.getUserId(),
                request.rating(),
                request.text()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PatchMapping("/{reviewId}")
    public ResponseEntity<ReviewResponse> update(
            @PathVariable Long movieId,
            @PathVariable Long reviewId,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody UpdateReviewRequest request
    ) {
        ReviewResponse response = reviewService.update(
                movieId,
                reviewId,
                userDetails.getUserId(),
                request
        );

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Void> delete(
            @PathVariable Long movieId,
            @PathVariable Long reviewId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        reviewService.delete(
                movieId,
                reviewId,
                userDetails.getUserId()
        );

        return ResponseEntity.noContent().build();
    }
}
