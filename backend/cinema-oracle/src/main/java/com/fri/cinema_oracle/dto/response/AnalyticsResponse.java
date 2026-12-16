package com.fri.cinema_oracle.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public final class AnalyticsResponse {

    private AnalyticsResponse() {
    }

    public record MovieRevenue(
            Long movieId,
            String movieTitle,
            BigDecimal totalRevenue,
            Long revenueRank,
            Long denseRevenueRank
    ) {
    }

    public record AuditoriumOccupancy(
            Long auditoriumId,
            String auditoriumName,
            BigDecimal averageOccupancyPercent,
            Long occupancyRank
    ) {
    }

    public record DailyRevenue(
            LocalDate date,
            BigDecimal dailyRevenue,
            BigDecimal cumulativeRevenue
    ) {
    }

    public record WeekdayAttendance(
            String dayOfWeek,
            Long totalTickets,
            BigDecimal averageDailyTickets,
            Long attendanceRank
    ) {
    }

    public record ActiveCustomer(
            Long customerId,
            String firstName,
            String lastName,
            Long reservationCount,
            Long customerRank
    ) {
    }

    public record MoviePopularity(
            Long movieId,
            String movieTitle,
            Long uniqueCustomerCount,
            Long popularityRank
    ) {
    }

    public record ReservationTicketCount(
            Long reservationId,
            Long customerId,
            String firstName,
            String lastName,
            LocalDateTime reservationDate,
            Long ticketCount,
            BigDecimal averageTicketCount,
            Long maximumTicketCount,
            Long ticketCountRank
    ) {
    }

    public record TicketTypeSales(
            Long ticketTypeId,
            String ticketType,
            Long ticketsSold,
            BigDecimal salesSharePercent,
            Long salesRank
    ) {
    }

    public record DailyTicketSales(
            LocalDate saleDate,
            Long ticketsSold,
            Long previousDayTickets,
            Long changeFromPreviousDay,
            BigDecimal changePercent
    ) {
    }

    public record LanguageDiversity(
            String languageName,
            Long movieCount,
            BigDecimal averageHours
    ) {
    }

    public record MovieDuration(
            Long movieId,
            String movieTitle,
            String durationText,
            BigDecimal durationHours
    ) {
    }

    public record GenreAudience(
            Long genreId,
            String genreName,
            Long movieCount,
            Long interestedUsers,
            Long ticketsSold,
            BigDecimal totalRevenue
    ) {
    }
}
