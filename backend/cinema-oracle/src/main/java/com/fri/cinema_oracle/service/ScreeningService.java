package com.fri.cinema_oracle.service;

import com.fri.cinema_oracle.dto.request.ReserveSeatRequest;
import com.fri.cinema_oracle.dto.response.PaymentResponse;
import com.fri.cinema_oracle.dto.response.ScreeningResponse;
import com.fri.cinema_oracle.dto.response.SeatResponse;
import com.fri.cinema_oracle.repository.ScreeningRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class ScreeningService {

    private final ScreeningRepository screeningRepository;
    private final PaymentService paymentService;

    public ScreeningService(
            ScreeningRepository screeningRepository,
            PaymentService paymentService
    ) {
        this.screeningRepository = screeningRepository;
        this.paymentService = paymentService;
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
        } catch (DateTimeParseException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid date."
            );
        }

        return screeningRepository.findAllByDate(parsedDate);
    }

    public ScreeningResponse getById(Long screeningId) {
        if (screeningId == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Screening ID is required."
            );
        }

        return screeningRepository.findById(screeningId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Screening does not exist."
                ));
    }

    public List<SeatResponse> findAvailableSeat(Long screeningId) {
        return screeningRepository.findAvailableSeats(screeningId);
    }

    @Transactional
    public PaymentResponse reserveSeats(
            Long screeningId,
            Long userId,
            List<ReserveSeatRequest> requests
    ) {
        if (screeningId == null || !screeningRepository.existsScreening(screeningId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Screening does not exist."
            );
        }

        if (requests == null || requests.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "At least one seat must be selected."
            );
        }

        Set<String> selectedSeats = new HashSet<>();

        for (ReserveSeatRequest request : requests) {
            String seatKey = request.rowNumber() + "-" + request.seatNumber();

            if (!selectedSeats.add(seatKey)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "The same seat cannot be selected more than once."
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
                        "One or more selected seats are already reserved."
                );
            }
        }

        BigDecimal seatPrice = screeningRepository.getScreeningPrice(screeningId);
        BigDecimal totalAmount = seatPrice.multiply(
                BigDecimal.valueOf(requests.size())
        );

        Long reservationId = screeningRepository.reserveSeats(
                screeningId,
                userId,
                requests
        );

        return paymentService.createPayment(
                reservationId,
                totalAmount
        );
    }
}
