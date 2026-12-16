package com.fri.cinema_oracle.service;

import com.fri.cinema_oracle.dto.response.AnalyticsResponse;
import com.fri.cinema_oracle.repository.AnalyticsRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.sql.Date;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class AnalyticsService {

    private final AnalyticsRepository analyticsRepository;

    public AnalyticsService(AnalyticsRepository analyticsRepository) {
        this.analyticsRepository = analyticsRepository;
    }

    public List<AnalyticsResponse.MovieRevenue> getMovieRevenues() {
        return analyticsRepository.findMovieRevenues();
    }

    public List<AnalyticsResponse.AuditoriumOccupancy> getAuditoriumOccupancy() {
        return analyticsRepository.findAuditoriumOccupancy();
    }

    public List<AnalyticsResponse.DailyRevenue> getCumulativeRevenue(
            LocalDate from,
            LocalDate to
    ) {
        SalesPeriod period = salesPeriod(from, to);
        return analyticsRepository.findCumulativeRevenue(period.from(), period.to());
    }

    public List<AnalyticsResponse.WeekdayAttendance> getWeekdayAttendance() {
        return analyticsRepository.findWeekdayAttendance();
    }

    public List<AnalyticsResponse.ActiveCustomer> getActiveCustomers() {
        return analyticsRepository.findActiveCustomers();
    }

    public List<AnalyticsResponse.MoviePopularity> getMoviePopularity() {
        return analyticsRepository.findMoviePopularity();
    }

    public List<AnalyticsResponse.ReservationTicketCount> getReservationTicketCounts() {
        return analyticsRepository.findReservationTicketCounts();
    }

    public List<AnalyticsResponse.TicketTypeSales> getTicketTypeSales() {
        return analyticsRepository.findTicketTypeSales();
    }

    public List<AnalyticsResponse.DailyTicketSales> getDailyTicketSales(
            LocalDate from,
            LocalDate to
    ) {
        SalesPeriod period = salesPeriod(from, to);
        return analyticsRepository.findDailyTicketSales(period.from(), period.to());
    }

    private record SalesPeriod(Date from, Date to) {}

    private SalesPeriod salesPeriod(LocalDate from, LocalDate to) {
        if (from == null && to == null) {
            to = LocalDate.now();
            from = to.minusDays(29);
        }
        if (from == null || to == null || from.isAfter(to)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "The date range must include a start date no later than its end date."
            );
        }
        return new SalesPeriod(Date.valueOf(from), Date.valueOf(to));
    }

    public List<AnalyticsResponse.LanguageDiversity> getLanguageDiversity() {
        return analyticsRepository.findLanguageDiversity();
    }

    public List<AnalyticsResponse.MovieDuration> getLongestMovies() {
        return analyticsRepository.findLongestMovies();
    }

    public List<AnalyticsResponse.GenreAudience> getGenreAudience() {
        return analyticsRepository.findGenreAudience();
    }
}
