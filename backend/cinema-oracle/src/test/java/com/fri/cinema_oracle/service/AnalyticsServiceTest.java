package com.fri.cinema_oracle.service;

import com.fri.cinema_oracle.repository.AnalyticsRepository;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.sql.Date;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

class AnalyticsServiceTest {

    private final AnalyticsRepository analyticsRepository = mock(AnalyticsRepository.class);
    private final AnalyticsService analyticsService = new AnalyticsService(analyticsRepository);

    @Test
    void defaultsToThirtyDaysIncludingToday() {
        LocalDate today = LocalDate.now();
        Date from = Date.valueOf(today.minusDays(29));
        Date to = Date.valueOf(today);

        analyticsService.getCumulativeRevenue(null, null);
        analyticsService.getDailyTicketSales(null, null);

        verify(analyticsRepository).findCumulativeRevenue(from, to);
        verify(analyticsRepository).findDailyTicketSales(from, to);
    }

    @Test
    void rejectsIncompleteDateRanges() {
        LocalDate today = LocalDate.now();
        assertThrows(ResponseStatusException.class, () -> analyticsService.getCumulativeRevenue(null, today));
        assertThrows(ResponseStatusException.class, () -> analyticsService.getDailyTicketSales(today, null));
        verifyNoInteractions(analyticsRepository);
    }

    @Test
    void rejectsReversedDateRangesForTimeSeriesReports() {
        LocalDate from = LocalDate.of(2026, 11, 30);
        LocalDate to = LocalDate.of(2026, 11, 1);

        assertAll(
                () -> assertEquals(
                        HttpStatus.BAD_REQUEST,
                        assertThrows(
                                ResponseStatusException.class,
                                () -> analyticsService.getCumulativeRevenue(from, to)
                        ).getStatusCode()
                ),
                () -> assertEquals(
                        HttpStatus.BAD_REQUEST,
                        assertThrows(
                                ResponseStatusException.class,
                                () -> analyticsService.getDailyTicketSales(from, to)
                        ).getStatusCode()
                )
        );

        verifyNoInteractions(analyticsRepository);
    }
}
