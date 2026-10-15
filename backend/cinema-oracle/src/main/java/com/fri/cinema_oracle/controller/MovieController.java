package com.fri.cinema_oracle.controller;

import com.fri.cinema_oracle.entity.Movie;
import com.fri.cinema_oracle.service.MovieService;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/movies")
public class MovieController {

    private final MovieService movieService;

    public MovieController(MovieService movieService) {
        this.movieService = movieService;
    }

    @GetMapping
    public List<Movie> findAll(Pageable pageable) {
        return movieService.findAll(pageable);
    }

    @GetMapping("/toprated")
    public List<Movie> findTopRated(Pageable pageable) {
        return movieService.findTopRated(pageable);
    }

    @GetMapping("/newest")
    public List<Movie> findNewest(Pageable pageable) {
        return movieService.findNewest(pageable);
    }
}
