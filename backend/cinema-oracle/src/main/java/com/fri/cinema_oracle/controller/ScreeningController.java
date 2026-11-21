package com.fri.cinema_oracle.controller;

import com.fri.cinema_oracle.dto.request.ReserveSeatRequest;
import com.fri.cinema_oracle.dto.response.PaymentResponse;
import com.fri.cinema_oracle.dto.response.ScreeningResponse;
import com.fri.cinema_oracle.dto.response.SeatResponse;
import com.fri.cinema_oracle.security.CustomUserDetails;
import com.fri.cinema_oracle.service.ScreeningService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/screenings")
public class ScreeningController {

    private final ScreeningService screeningService;

    public ScreeningController(ScreeningService screeningService) {
        this.screeningService = screeningService;
    }

    @Operation(
            summary = "Get screenings by date",
            description = "Returns a list of screenings scheduled for the specified date. The date must use the ISO format YYYY-MM-DD."
    )
    @GetMapping
    public ResponseEntity<List<ScreeningResponse>> getAllByDate(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            String date
    ) {
        return ResponseEntity.ok(screeningService.getAllByDate(date));
    }

    @Operation(
            summary = "Get screening by ID",
            description = "Returns the details of a specific screening."
    )
    @GetMapping("/{screeningId}")
    public ResponseEntity<ScreeningResponse> getById(
            @PathVariable Long screeningId
    ) {
        return ResponseEntity.ok(screeningService.getById(screeningId));
    }

    @Operation(
            summary = "Get available seats",
            description = "Returns the seats available for reservation for the specified screening."
    )
    @GetMapping("/{screeningId}/seat")
    public ResponseEntity<List<SeatResponse>> findAvailableSeat(
            @PathVariable Long screeningId
    ) {
        return ResponseEntity.ok(screeningService.findAvailableSeat(screeningId));
    }

    @Operation(
            summary = "Reserve a seat",
            description = "Reserves the selected seats for the specified screening on behalf of the authenticated user, calculates the total payment amount based on the screening price and number of selected seats, creates a payment marked as PAID, generates an invoice containing the reservation, customer, movie, seat and payment details as XML through a procedure, and returns the payment details including the associated invoice ID."
    )
    @PostMapping("/{screeningId}/seat")
    public ResponseEntity<PaymentResponse> reserveSeat(
            @PathVariable Long screeningId,
            @AuthenticationPrincipal CustomUserDetails customUserDetails,
            @Valid @RequestBody List<ReserveSeatRequest> requests
    ) {
        PaymentResponse payment = screeningService.reserveSeats(
                screeningId,
                customUserDetails.getUserId(),
                requests
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(payment);
    }
}
