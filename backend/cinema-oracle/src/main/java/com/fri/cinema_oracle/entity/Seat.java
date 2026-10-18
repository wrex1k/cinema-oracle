package com.fri.cinema_oracle.entity;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class Seat {
    private Long seatId;
    private Long auditoriumId;
    private Integer rowNumber;
    private Integer seatNumber;

    public Seat() {
    }

    public Seat(Long seatId, Long auditoriumId, Integer rowNumber, Integer seatNumber) {
        this.seatId = seatId;
        this.auditoriumId = auditoriumId;
        this.rowNumber = rowNumber;
        this.seatNumber = seatNumber;
    }
}
