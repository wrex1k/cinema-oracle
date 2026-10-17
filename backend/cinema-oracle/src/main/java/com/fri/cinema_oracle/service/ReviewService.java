package com.fri.cinema_oracle.service;

import com.fri.cinema_oracle.dto.response.ReviewResponse;
import com.fri.cinema_oracle.mapper.ReviewMapper;
import com.fri.cinema_oracle.repository.ReviewRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;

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
}