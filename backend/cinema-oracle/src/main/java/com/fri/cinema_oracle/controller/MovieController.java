package com.fri.cinema_oracle.controller;

import com.fri.cinema_oracle.dto.response.MovieResponse;
import com.fri.cinema_oracle.service.MovieService;
import org.springframework.data.domain.Pageable;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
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

    @Operation(
            summary = "Get all movies",
            description = "Returns a paginated list of movies with their available movie details."
    )
    @GetMapping
    public List<MovieResponse> findAll(Pageable pageable) {
        return movieService.findAll(pageable);
    }

    @Operation(
            summary = "Get movie by ID",
            description = "Returns the details of a specific movie identified by its ID."
    )
    @GetMapping("/{id}")
    public MovieResponse findById(@PathVariable Long id) {
        return movieService.findById(id);
    }

    @Operation(
            summary = "Get top-rated movies",
            description = "Returns a paginated list of the highest-rated movies."
    )
    @GetMapping("/toprated")
    public List<MovieResponse> findTopRated(Pageable pageable) {
        return movieService.findTopRated(pageable);
    }

    @Operation(
            summary = "Get newest movies",
            description = "Returns a paginated list of the newest movies."
    )
    @GetMapping("/newest")
    public List<MovieResponse> findNewest(Pageable pageable) {
        return movieService.findNewest(pageable);
    }
}