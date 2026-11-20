
package com.fri.cinema_oracle.service;

import com.fri.cinema_oracle.dto.request.UpdateReviewRequest;
import com.fri.cinema_oracle.dto.response.ReviewResponse;
import com.fri.cinema_oracle.entity.Review;
import com.fri.cinema_oracle.mapper.ReviewMapper;
import com.fri.cinema_oracle.repository.ReviewRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;

    public ReviewService(ReviewRepository reviewRepository) {
        this.reviewRepository = reviewRepository;
    }

    public List<ReviewResponse> findAll(Long movieId, Pageable pageable) {
        return reviewRepository.findAll(movieId, pageable)
                .stream()
                .map(ReviewMapper::toResponse)
                .toList();
    }

    public ReviewResponse create(
            Long movieId,
            Long userId,
            Integer rating,
            String text
    ) {
        if (reviewRepository.existsByMovieAndUser(movieId, userId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already reviewed this movie"
            );
        }

        Review review = reviewRepository.create(movieId, userId, rating, text);

        return ReviewMapper.toResponse(review);
    }

    public ReviewResponse update(
            Long movieId,
            Long reviewId,
            Long userId,
            UpdateReviewRequest request
    ) {
        if (request.rating() == null && request.text() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "At least one field must be provided"
            );
        }

        Review review = reviewRepository.update(
                movieId,
                reviewId,
                userId,
                request.rating(),
                request.text()
        );

        if (review == null) {
            Review existingReview = reviewRepository.findById(movieId, reviewId);

            if (existingReview != null && !Objects.equals(existingReview.getUserId(), userId)) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "You are not allowed to modify this review"
                );
            }

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Review not found"
            );
        }

        return ReviewMapper.toResponse(review);
    }

    public void delete(Long movieId, Long reviewId, Long userId) {
        checkOwnership(movieId, reviewId, userId);

        boolean deleted = reviewRepository.delete(
                movieId,
                reviewId,
                userId
        );

        if (!deleted) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Review not found"
            );
        }
    }

    private void checkOwnership(Long movieId, Long reviewId, Long userId) {
        Review review = reviewRepository.findById(movieId, reviewId);

        if (review == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Review not found"
            );
        }

        if (!review.getUserId().equals(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to modify this review"
            );
        }
    }
}
