package com.fri.cinema_oracle.repository;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fri.cinema_oracle.dto.response.AnalyticsResponse;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

import java.math.BigDecimal;
import java.sql.Date;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

@EnabledIfEnvironmentVariable(named = "SPRING_DATASOURCE_URL", matches = "jdbc:oracle:.*")
class AnalyticsRepositoryOracleTest {

    private final JdbcTemplate jdbc = new JdbcTemplate(new DriverManagerDataSource(
            System.getenv("SPRING_DATASOURCE_URL"),
            System.getenv("SPRING_DATASOURCE_USERNAME"),
            System.getenv("SPRING_DATASOURCE_PASSWORD")
    ));
    private final AnalyticsRepository reports = new AnalyticsRepository(jdbc, new ObjectMapper());

    @Test
    void dailyReportsIncludeBothBoundariesAndDaysWithoutSales() {
        LocalDate first = jdbc.queryForObject(
                "SELECT NVL(TRUNC(MIN(sale_date)), TRUNC(SYSDATE)) FROM ticket", Date.class
        ).toLocalDate();
        Date from = Date.valueOf(first.minusDays(1));
        Date to = Date.valueOf(first);
        long firstDayTickets = jdbc.queryForObject(
                "SELECT COUNT(*) FROM ticket WHERE TRUNC(sale_date) = ?", Long.class, to);
        BigDecimal firstDayRevenue = jdbc.queryForObject(
                "SELECT NVL(SUM(price), 0) FROM ticket WHERE TRUNC(sale_date) = ?", BigDecimal.class, to);
        var revenue = reports.findCumulativeRevenue(from, to);
        var sales = reports.findDailyTicketSales(from, to);

        assertThat(revenue).extracting(AnalyticsResponse.DailyRevenue::date)
                .containsExactly(first.minusDays(1), first);
        assertThat(revenue.getFirst().dailyRevenue()).isZero();
        assertThat(revenue.getLast().dailyRevenue()).isEqualByComparingTo(firstDayRevenue);
        assertThat(revenue.getLast().cumulativeRevenue()).isEqualByComparingTo(firstDayRevenue);
        assertThat(sales).containsExactly(
                new AnalyticsResponse.DailyTicketSales(first.minusDays(1), 0L, null, null, null),
                new AnalyticsResponse.DailyTicketSales(first, firstDayTickets, 0L, firstDayTickets, null)
        );
        assertThat(reports.findDailyTicketSales(to, to)).singleElement().satisfies(day -> {
            assertThat(day.previousDayTickets()).isNull();
            assertThat(day.changeFromPreviousDay()).isNull();
        });
    }

    @Test
    void salesAndAttendanceReconcileWithIssuedTickets() {
        var movies = reports.findMovieRevenues();
        assertThat(movies).hasSize(jdbc.queryForObject("SELECT COUNT(*) FROM movie", Integer.class));
        assertThat(movies.stream().map(AnalyticsResponse.MovieRevenue::totalRevenue).reduce(BigDecimal.ZERO, BigDecimal::add))
                .isEqualByComparingTo(jdbc.queryForObject("SELECT NVL(SUM(price), 0) FROM ticket", BigDecimal.class));
        long tickets = jdbc.queryForObject("SELECT COUNT(*) FROM ticket", Long.class);
        assertThat(reports.findWeekdayAttendance().stream().mapToLong(AnalyticsResponse.WeekdayAttendance::totalTickets).sum())
                .isEqualTo(tickets);
        var types = reports.findTicketTypeSales();
        assertThat(types).hasSize(jdbc.queryForObject("SELECT COUNT(*) FROM ticket_type", Integer.class));
        assertThat(types.stream().mapToLong(AnalyticsResponse.TicketTypeSales::ticketsSold).sum()).isEqualTo(tickets);
        assertThat(reports.findAuditoriumOccupancy()).allSatisfy(room ->
                assertThat(room.averageOccupancyPercent()).isBetween(BigDecimal.ZERO, BigDecimal.valueOf(100)));
    }

    @Test
    void reservationsCountSeatsButCustomerActivityExcludesCancellations() {
        var sizes = reports.findReservationTicketCounts();
        assertThat(sizes).hasSize(jdbc.queryForObject("SELECT COUNT(*) FROM reservation", Integer.class));
        assertThat(sizes.stream().mapToLong(AnalyticsResponse.ReservationTicketCount::ticketCount).sum())
                .isEqualTo(jdbc.queryForObject("SELECT COUNT(*) FROM reserved_seat", Long.class));
        assertThat(sizes).allSatisfy(row -> {
            assertThat(row.customerId()).isNull();
            assertThat(row.reservationDate()).isNull();
        });
        var customers = reports.findActiveCustomers();
        assertThat(customers.stream().mapToLong(AnalyticsResponse.ActiveCustomer::reservationCount).sum())
                .isEqualTo(jdbc.queryForObject("SELECT COUNT(*) FROM reservation WHERE status <> 'CANCELLED'", Long.class));
        var topNames = jdbc.queryForList("""
                SELECT u.first_name || ' ' || u.last_name
                FROM app_user u
                JOIN reservation r ON r.user_id = u.user_id
                WHERE r.status <> 'CANCELLED'
                GROUP BY u.user_id, u.first_name, u.last_name
                ORDER BY COUNT(*) DESC, u.user_id
                FETCH FIRST 8 ROWS ONLY
                """, String.class);
        assertThat(customers.stream().limit(8).map(row -> row.firstName() + " " + row.lastName()))
                .containsExactlyElementsOf(topNames);
        assertThat(customers.stream().skip(8)).allSatisfy(row -> {
            assertThat(row.firstName()).isEqualTo("Anonymous");
            assertThat(row.lastName()).isEqualTo("customer");
        });
        assertThat(customers).allSatisfy(row -> assertThat(row.customerId()).isEqualTo(row.customerRank()));
    }

    @Test
    void catalogueReportsIncludeUnsoldMoviesAndGenres() {
        int movies = jdbc.queryForObject("SELECT COUNT(*) FROM movie", Integer.class);
        assertThat(reports.findMoviePopularity()).hasSize(movies);
        assertThat(reports.findLongestMovies()).hasSize(Math.min(movies, 15))
                .extracting(AnalyticsResponse.MovieDuration::durationHours).isSortedAccordingTo(java.util.Comparator.reverseOrder());
        assertThat(reports.findLanguageDiversity()).allSatisfy(language ->
                assertThat(language.movieCount()).isBetween(1L, (long) movies));
        var genres = reports.findGenreAudience();
        assertThat(genres).hasSize(jdbc.queryForObject("SELECT COUNT(*) FROM genre", Integer.class));
        assertThat(genres.stream().mapToLong(AnalyticsResponse.GenreAudience::movieCount).sum())
                .isEqualTo(jdbc.queryForObject("SELECT COUNT(*) FROM movie_genre", Long.class));
    }
}
