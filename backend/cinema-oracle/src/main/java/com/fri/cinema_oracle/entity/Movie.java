package com.fri.cinema_oracle.entity;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class Movie {

    private Long movieId;
    private String title;
    private String description;
    private LocalDateTime releaseDate;
    private Integer durationMinutes;
    private byte[] poster;
    Double averageRating;

    public Movie() {
    }

    public Movie(Long movieId, String title, String description, LocalDateTime releaseDate, Integer durationMinutes, byte[] poster, Double averageRating) {
        this.movieId = movieId;
        this.title = title;
        this.description = description;
        this.releaseDate = releaseDate;
        this.durationMinutes = durationMinutes;
        this.poster = poster;
        this.averageRating = averageRating;
    }
}