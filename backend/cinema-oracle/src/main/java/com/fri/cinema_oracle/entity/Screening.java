package com.fri.cinema_oracle.entity;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
public class Screening {
    private Long screeningId;
    private Long movieId;
    private Long auditoriumId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private BigDecimal price;

    public Screening() {
    }

    public Screening(
            Long screeningId,
            Long movieId,
            Long auditoriumId,
            LocalDateTime startTime,
            LocalDateTime endTime,
            BigDecimal price
            ) {
        this.screeningId = screeningId;
        this.movieId = movieId;
        this.auditoriumId = auditoriumId;
        this.startTime = startTime;
        this.endTime = endTime;
        this.price = price;
    }
}


