package com.fri.cinema_oracle.service;

import com.fri.cinema_oracle.entity.Movie;
import com.fri.cinema_oracle.repository.MovieRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MovieService {

    private final MovieRepository movieRepository;

    public MovieService(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    public List<Movie> findAll(Pageable pageable) {
        return movieRepository.findAll(pageable);
    }

    public List<Movie> findTopRated(Pageable pageable) {
        return movieRepository.findTopRated(pageable);
    }

    public List<Movie> findNewest(Pageable pageable) {
        return movieRepository.findNewest(pageable);
    }
}