package com.fri.cinema_oracle.service;

import com.fri.cinema_oracle.dto.request.ReserveSeatRequest;
import com.fri.cinema_oracle.dto.response.ScreeningResponse;
import com.fri.cinema_oracle.dto.response.SeatResponse;
import com.fri.cinema_oracle.repository.ScreeningRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class ScreeningService {

    private final ScreeningRepository screeningRepository;

    public ScreeningService(ScreeningRepository screeningRepository) {
        this.screeningRepository = screeningRepository;
    }

    public List<ScreeningResponse> getAllByDate(String date) {
        if (date == null || !date.matches("^\\d{4}-\\d{2}-\\d{2}$")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid date format. Expected YYYY-MM-DD."
            );
        }

        LocalDate parsedDate;

        try {
            parsedDate = LocalDate.parse(date);
        } catch (java.time.format.DateTimeParseException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid date."
            );
        }

        return screeningRepository.findAllByDate(parsedDate);
    }

    public List<SeatResponse> findAvailableSeat(Long screeningId) {
        return screeningRepository.findAvailableSeats(screeningId);
    }

    @Transactional
    public Long reserveSeat(
            Long screeningId,
            Long userId,
            ReserveSeatRequest request
    ) {
        if (!screeningRepository.existsScreening(screeningId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Screening does not exist."
            );
        }

        if (!screeningRepository.existsSeat(
                screeningId,
                request.rowNumber(),
                request.seatNumber()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Seat does not exist in this screening."
            );
        }

        if (screeningRepository.isSeatReserved(
                screeningId,
                request.rowNumber(),
                request.seatNumber()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This seat is already reserved."
            );
        }

        return screeningRepository.reserveSeat(
                screeningId,
                userId,
                request.rowNumber(),
                request.seatNumber()
        );
    }
}