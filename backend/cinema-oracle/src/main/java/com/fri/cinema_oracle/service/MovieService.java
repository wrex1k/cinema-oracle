package com.fri.cinema_oracle.service;

import com.fri.cinema_oracle.dto.response.MovieResponse;
import com.fri.cinema_oracle.mapper.MovieMapper;
import com.fri.cinema_oracle.repository.MovieRepository;
import com.fri.cinema_oracle.repository.ReviewRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class MovieService {

    private final MovieRepository movieRepository;
    private final ReviewRepository reviewRepository;

    public MovieService(MovieRepository movieRepository, ReviewRepository reviewRepository) {
        this.movieRepository = movieRepository;
        this.reviewRepository = reviewRepository;
    }

    public List<MovieResponse> findAll(Pageable pageable) {
        return movieRepository.findAll(pageable)
                .stream()
                .map(MovieMapper::toResponse)
                .toList();
    }

    public MovieResponse findById(Long id) {
        return movieRepository.findById(id)
                .map(MovieMapper::toResponse)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Movie not found: " + id
                ));
    }

    public List<MovieResponse> findTopRated(Pageable pageable) {
        double globalAverage = reviewRepository.findGlobalAverageRating();

        return movieRepository.findTopRated(pageable)
                .stream()
                .peek(movie -> {
                    double average = reviewRepository.findAverageRating(movie.getMovieId());
                    long count = reviewRepository.countByMovieId(movie.getMovieId());

                    double bayesianRating = (count * average + 10 * globalAverage) / (count + 10);

                    movie.setAverageRating(bayesianRating);
                })
                .map(MovieMapper::toResponse)
                .toList();
    }

    public List<MovieResponse> findNewest(Pageable pageable) {
        return movieRepository.findNewest(pageable)
                .stream()
                .map(MovieMapper::toResponse)
                .toList();
    }
}
