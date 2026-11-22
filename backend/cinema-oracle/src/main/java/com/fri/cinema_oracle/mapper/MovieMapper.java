package com.fri.cinema_oracle.mapper;

import com.fri.cinema_oracle.dto.response.MovieResponse;
import com.fri.cinema_oracle.entity.Movie;

public class MovieMapper {

    public static MovieResponse toResponse(Movie movie) {
        return new MovieResponse(
                movie.getMovieId(),
                movie.getTitle(),
                movie.getDescription(),
                movie.getReleaseDate(),
                movie.getDurationMinutes(),
                movie.getPoster(),
                movie.getAverageRating() != null ? movie.getAverageRating() : 0.0
        );
    }
}