package com.fri.cinema_oracle.controller;

import com.fri.cinema_oracle.dto.request.ReserveSeatRequest;
import com.fri.cinema_oracle.dto.response.ScreeningResponse;
import com.fri.cinema_oracle.dto.response.SeatResponse;
import com.fri.cinema_oracle.security.CustomUserDetails;
import com.fri.cinema_oracle.service.ScreeningService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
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

    @GetMapping
    public List<ScreeningResponse> getAllByDate(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            String date
    ) {
        return screeningService.getAllByDate(date);
    }

    @GetMapping("/{screeningId}/seat")
    public List<SeatResponse> findAvailableSeat(
            @PathVariable Long screeningId
    ) {
        return screeningService.findAvailableSeat(screeningId);
    }

    @PostMapping("/{screeningId}/seat")
    public Long reserveSeat(
            @PathVariable Long screeningId,
            @AuthenticationPrincipal CustomUserDetails customUserDetails,
            @Valid @RequestBody ReserveSeatRequest request
    ) {
        return screeningService.reserveSeat(
                screeningId,
                customUserDetails.getUserId(),
                request
        );
    }
}