package com.fri.cinema_oracle.controller;

import com.fri.cinema_oracle.dto.response.AnalyticsResponse;
import com.fri.cinema_oracle.service.AnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @Operation(summary = "Rank all films by ticket revenue, including films with no sales",
                description = "revenueRank skips positions after ties; denseRevenueRank does not.")
    @GetMapping("/movies/revenue")
    public ResponseEntity<List<AnalyticsResponse.MovieRevenue>> getMovieRevenues() {
        return ResponseEntity.ok(analyticsService.getMovieRevenues());
    }

    @Operation(summary = "Rank auditoriums by mean occupancy per screening, including empty screenings")
    @GetMapping("/auditoriums/occupancy")
    public ResponseEntity<List<AnalyticsResponse.AuditoriumOccupancy>> getAuditoriumOccupancy() {
        return ResponseEntity.ok(analyticsService.getAuditoriumOccupancy());
    }

    @Operation(summary = "Get daily and cumulative revenue by sale date",
                description = "Defaults to the last 30 days including today. Supply both dates for a custom inclusive range.")
    @GetMapping("/revenue/daily")
    public ResponseEntity<List<AnalyticsResponse.DailyRevenue>> getCumulativeRevenue(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(analyticsService.getCumulativeRevenue(from, to));
    }

    @Operation(summary = "Get weekday totals and rank by average tickets per day with screenings")
    @GetMapping("/screenings/weekdays")
    public ResponseEntity<List<AnalyticsResponse.WeekdayAttendance>> getWeekdayAttendance() {
        return ResponseEntity.ok(analyticsService.getWeekdayAttendance());
    }

    @Operation(summary = "Rank customers by non-cancelled reservations",
            description = "Only the top eight include full names. customerId is the report row number, not a user ID.")
    @GetMapping("/customers/active")
    public ResponseEntity<List<AnalyticsResponse.ActiveCustomer>> getActiveCustomers() {
        return ResponseEntity.ok(analyticsService.getActiveCustomers());
    }

    @Operation(summary = "Rank films by distinct ticket buyers, excluding cancelled reservations")
    @GetMapping("/movies/popularity")
    public ResponseEntity<List<AnalyticsResponse.MoviePopularity>> getMoviePopularity() {
        return ResponseEntity.ok(analyticsService.getMoviePopularity());
    }

    @Operation(summary = "Rank all reservations by reserved seats, including cancellations",
                description = "ticketCount counts seats, not issued tickets. reservationId is the report row number.")
    @GetMapping("/reservations/tickets")
    public ResponseEntity<List<AnalyticsResponse.ReservationTicketCount>> getReservationTicketCounts() {
        return ResponseEntity.ok(analyticsService.getReservationTicketCounts());
    }

    @Operation(summary = "Rank ticket types by sales and show each type's share of all tickets")
    @GetMapping("/tickets/types")
    public ResponseEntity<List<AnalyticsResponse.TicketTypeSales>> getTicketTypeSales() {
        return ResponseEntity.ok(analyticsService.getTicketTypeSales());
    }

    @Operation(summary = "Compare daily ticket sales with the previous day in the inclusive range",
            description = "Defaults to the last 30 days including today. Supply both dates for a custom range. "
                    + "The first day has no comparison. Percentage change is null after zero sales.")
    @GetMapping("/tickets/daily")
    public ResponseEntity<List<AnalyticsResponse.DailyTicketSales>> getDailyTicketSales(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(analyticsService.getDailyTicketSales(from, to));
    }

    @Operation(summary = "Count films once per language and average their duration in hours")
    @GetMapping("/movies/languages")
    public ResponseEntity<List<AnalyticsResponse.LanguageDiversity>> getLanguageDiversity() {
        return ResponseEntity.ok(analyticsService.getLanguageDiversity());
    }

    @Operation(summary = "Get up to 15 longest films ordered by running time")
    @GetMapping("/movies/duration")
    public ResponseEntity<List<AnalyticsResponse.MovieDuration>> getLongestMovies() {
        return ResponseEntity.ok(analyticsService.getLongestMovies());
    }

    @Operation(summary = "Compare favourite genres with ticket sales and revenue",
                description = "Sales exclude cancelled reservations. A film contributes to every assigned genre.")
    @GetMapping("/genres/audience")
    public ResponseEntity<List<AnalyticsResponse.GenreAudience>> getGenreAudience() {
        return ResponseEntity.ok(analyticsService.getGenreAudience());
    }
}
