package com.fri.cinema_oracle.repository;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fri.cinema_oracle.dto.response.AnalyticsResponse;
import org.springframework.jdbc.core.CallableStatementCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.io.IOException;
import java.io.Reader;
import java.sql.Clob;
import java.sql.Date;
import java.sql.SQLException;
import java.sql.Types;
import java.util.List;

@Repository
public class AnalyticsRepository {

    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public AnalyticsRepository(JdbcTemplate jdbcTemplate, ObjectMapper objectMapper) {
        this.jdbcTemplate = jdbcTemplate;
        this.objectMapper = objectMapper;
    }

    public List<AnalyticsResponse.MovieRevenue> findMovieRevenues() {
        String sql = """
                WITH movie_revenue AS (
                    SELECT m.movie_id, m.title, NVL(SUM(t.price), 0) AS total_revenue
                    FROM movie m
                    LEFT JOIN screening sc ON sc.movie_id = m.movie_id
                    LEFT JOIN reserved_seat rs ON rs.screening_id = sc.screening_id
                    LEFT JOIN ticket t ON t.reserved_seat_id = rs.reserved_seat_id
                    GROUP BY m.movie_id, m.title
                )
                SELECT movie_id, title, total_revenue,
                       RANK() OVER (ORDER BY total_revenue DESC) AS revenue_rank,
                       DENSE_RANK() OVER (ORDER BY total_revenue DESC) AS dense_revenue_rank
                FROM movie_revenue
                ORDER BY total_revenue DESC, title, movie_id
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> new AnalyticsResponse.MovieRevenue(
                rs.getLong("movie_id"),
                rs.getString("title"),
                rs.getBigDecimal("total_revenue"),
                rs.getLong("revenue_rank"),
                rs.getLong("dense_revenue_rank")
        ));
    }

    public List<AnalyticsResponse.AuditoriumOccupancy> findAuditoriumOccupancy() {
        // Each seat has at most one reservation per screening and at most one ticket.
        String sql = """
                WITH screening_occupancy AS (
                    SELECT sc.auditorium_id, sc.screening_id,
                           100 * COUNT(t.ticket_id) / COUNT(*) AS occupancy
                    FROM screening sc
                    JOIN seat s ON s.auditorium_id = sc.auditorium_id
                    LEFT JOIN reserved_seat rs ON rs.screening_id = sc.screening_id
                                              AND rs.seat_id = s.seat_id
                    LEFT JOIN ticket t ON t.reserved_seat_id = rs.reserved_seat_id
                    GROUP BY sc.auditorium_id, sc.screening_id
                )
                SELECT a.auditorium_id, a.name AS auditorium_name,
                       ROUND(AVG(s.occupancy), 2) AS average_occupancy_percent,
                       RANK() OVER (ORDER BY AVG(s.occupancy) DESC) AS occupancy_rank
                FROM auditorium a
                JOIN screening_occupancy s ON s.auditorium_id = a.auditorium_id
                GROUP BY a.auditorium_id, a.name
                ORDER BY occupancy_rank, a.name
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> new AnalyticsResponse.AuditoriumOccupancy(
                rs.getLong("auditorium_id"),
                rs.getString("auditorium_name"),
                rs.getBigDecimal("average_occupancy_percent"),
                rs.getLong("occupancy_rank")
        ));
    }

    public List<AnalyticsResponse.DailyRevenue> findCumulativeRevenue(Date from, Date to) {
        String sql = """
                WITH calendar AS (
                    SELECT ? + LEVEL - 1 AS sale_day
                    FROM dual
                    CONNECT BY LEVEL <= ? - ? + 1
                ), daily_revenue AS (
                    SELECT c.sale_day, NVL(SUM(t.price), 0) AS revenue
                    FROM calendar c
                    LEFT JOIN ticket t ON t.sale_date >= c.sale_day AND t.sale_date < c.sale_day + 1
                    GROUP BY c.sale_day
                )
                SELECT sale_day, revenue,
                       SUM(revenue) OVER (ORDER BY sale_day ROWS UNBOUNDED PRECEDING) AS cumulative_revenue
                FROM daily_revenue
                ORDER BY sale_day
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> new AnalyticsResponse.DailyRevenue(
                rs.getDate("sale_day").toLocalDate(),
                rs.getBigDecimal("revenue"),
                rs.getBigDecimal("cumulative_revenue")
        ), from, to, from);
    }

    public List<AnalyticsResponse.WeekdayAttendance> findWeekdayAttendance() {
        String sql = """
                WITH daily_attendance AS (
                    SELECT TRUNC(sc.start_time) AS screening_day, COUNT(t.ticket_id) AS tickets_sold
                    FROM screening sc
                    LEFT JOIN reserved_seat rs ON rs.screening_id = sc.screening_id
                    LEFT JOIN ticket t ON t.reserved_seat_id = rs.reserved_seat_id
                    GROUP BY TRUNC(sc.start_time)
                )
                SELECT TO_CHAR(screening_day, 'FMDay', 'NLS_DATE_LANGUAGE=ENGLISH') AS day_of_week,
                       SUM(tickets_sold) AS total_tickets,
                       ROUND(AVG(tickets_sold), 2) AS average_daily_tickets,
                       RANK() OVER (ORDER BY AVG(tickets_sold) DESC) AS attendance_rank
                FROM daily_attendance
                GROUP BY TO_CHAR(screening_day, 'FMDay', 'NLS_DATE_LANGUAGE=ENGLISH')
                ORDER BY MIN(screening_day - TRUNC(screening_day, 'IW'))
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> new AnalyticsResponse.WeekdayAttendance(
                rs.getString("day_of_week"),
                rs.getLong("total_tickets"),
                rs.getBigDecimal("average_daily_tickets"),
                rs.getLong("attendance_rank")
        ));
    }

    public List<AnalyticsResponse.ActiveCustomer> findActiveCustomers() {
        String sql = """
                WITH activity AS (
                    SELECT user_id, COUNT(*) AS reservation_count,
                           ROW_NUMBER() OVER (ORDER BY COUNT(*) DESC, user_id) AS customer_rank
                    FROM reservation
                    WHERE status <> 'CANCELLED'
                    GROUP BY user_id
                )
                SELECT a.customer_rank, a.reservation_count,
                       NVL(u.first_name, 'Anonymous') AS first_name, NVL(u.last_name, 'customer') AS last_name
                FROM activity a
                LEFT JOIN app_user u ON u.user_id = a.user_id AND a.customer_rank <= 8
                ORDER BY a.customer_rank
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> new AnalyticsResponse.ActiveCustomer(
                rs.getLong("customer_rank"),
                rs.getString("first_name"),
                rs.getString("last_name"),
                rs.getLong("reservation_count"),
                rs.getLong("customer_rank")
        ));
    }

    public List<AnalyticsResponse.MoviePopularity> findMoviePopularity() {
        String sql = """
                WITH buyers AS (
                    SELECT sc.movie_id, r.user_id
                    FROM ticket t
                    JOIN reserved_seat rs ON rs.reserved_seat_id = t.reserved_seat_id
                    JOIN reservation r ON r.reservation_id = rs.reservation_id
                    JOIN screening sc ON sc.screening_id = rs.screening_id
                    WHERE r.status <> 'CANCELLED'
                )
                SELECT m.movie_id, m.title, COUNT(DISTINCT b.user_id) AS unique_customer_count,
                       DENSE_RANK() OVER (ORDER BY COUNT(DISTINCT b.user_id) DESC) AS popularity_rank
                FROM movie m
                LEFT JOIN buyers b ON b.movie_id = m.movie_id
                GROUP BY m.movie_id, m.title
                ORDER BY popularity_rank, m.title, m.movie_id
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> new AnalyticsResponse.MoviePopularity(
                rs.getLong("movie_id"),
                rs.getString("title"),
                rs.getLong("unique_customer_count"),
                rs.getLong("popularity_rank")
        ));
    }

    public List<AnalyticsResponse.ReservationTicketCount> findReservationTicketCounts() {
        // The public ticketCount fields describe reserved seats, even if no ticket was issued.
        String sql = """
                WITH reservation_sizes AS (
                    SELECT r.reservation_id, COUNT(rs.reserved_seat_id) AS seat_count
                    FROM reservation r
                    LEFT JOIN reserved_seat rs ON rs.reservation_id = r.reservation_id
                    GROUP BY r.reservation_id
                )
                SELECT seat_count, AVG(seat_count) OVER () AS average_seats,
                       MAX(seat_count) OVER () AS maximum_seats,
                       RANK() OVER (ORDER BY seat_count DESC) AS seat_rank
                FROM reservation_sizes
                ORDER BY seat_count DESC, reservation_id
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> new AnalyticsResponse.ReservationTicketCount(
                (long) rowNum + 1,
                null,
                "Anonymous",
                "customer",
                null,
                rs.getLong("seat_count"),
                rs.getBigDecimal("average_seats"),
                rs.getLong("maximum_seats"),
                rs.getLong("seat_rank")
        ));
    }

    public List<AnalyticsResponse.TicketTypeSales> findTicketTypeSales() {
        String sql = """
                WITH sales AS (
                    SELECT tt.ticket_type_id, tt.name AS ticket_type, COUNT(t.ticket_id) AS tickets_sold
                    FROM ticket_type tt
                    LEFT JOIN ticket t ON t.ticket_type_id = tt.ticket_type_id
                    GROUP BY tt.ticket_type_id, tt.name
                )
                SELECT ticket_type_id, ticket_type, tickets_sold,
                       NVL(ROUND(100 * tickets_sold / NULLIF(SUM(tickets_sold) OVER (), 0), 2), 0) AS sales_share_percent,
                       RANK() OVER (ORDER BY tickets_sold DESC) AS sales_rank
                FROM sales
                ORDER BY tickets_sold DESC, ticket_type
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> new AnalyticsResponse.TicketTypeSales(
                rs.getLong("ticket_type_id"),
                rs.getString("ticket_type"),
                rs.getLong("tickets_sold"),
                rs.getBigDecimal("sales_share_percent"),
                rs.getLong("sales_rank")
        ));
    }

    public List<AnalyticsResponse.DailyTicketSales> findDailyTicketSales(Date from, Date to) {
        String sql = """
                WITH calendar AS (
                    SELECT ? + LEVEL - 1 AS sale_day
                    FROM dual
                    CONNECT BY LEVEL <= ? - ? + 1
                ), daily_sales AS (
                    SELECT c.sale_day, COUNT(t.ticket_id) AS tickets_sold,
                           LAG(COUNT(t.ticket_id)) OVER (ORDER BY c.sale_day) AS previous_day_tickets
                    FROM calendar c
                    LEFT JOIN ticket t ON t.sale_date >= c.sale_day AND t.sale_date < c.sale_day + 1
                    GROUP BY c.sale_day
                )
                SELECT sale_day, tickets_sold, previous_day_tickets,
                       tickets_sold - previous_day_tickets AS change_from_previous_day,
                       ROUND(100 * (tickets_sold - previous_day_tickets)
                             / NULLIF(previous_day_tickets, 0), 2) AS change_percent
                FROM daily_sales
                ORDER BY sale_day
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> new AnalyticsResponse.DailyTicketSales(
                rs.getDate("sale_day").toLocalDate(),
                rs.getLong("tickets_sold"),
                rs.getObject("previous_day_tickets", Long.class),
                rs.getObject("change_from_previous_day", Long.class),
                rs.getBigDecimal("change_percent")
        ), from, to, from);
    }

    public List<AnalyticsResponse.LanguageDiversity> findLanguageDiversity() {
        String sql = """
                WITH film_languages AS (
                    SELECT DISTINCT m.movie_id, l.column_value AS language_name,
                           m.duration.in_hours() AS hours
                    FROM movie m, TABLE(m.languages) l
                    WHERE l.column_value IS NOT NULL
                )
                SELECT language_name, COUNT(*) AS movie_count, ROUND(AVG(hours), 2) AS average_hours
                FROM film_languages
                GROUP BY language_name
                ORDER BY movie_count DESC, language_name
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> new AnalyticsResponse.LanguageDiversity(
                rs.getString("language_name"),
                rs.getLong("movie_count"),
                rs.getBigDecimal("average_hours")
        ));
    }

    public List<AnalyticsResponse.MovieDuration> findLongestMovies() {
        String sql = """
                SELECT m.movie_id, m.title,
                       m.duration.to_text() AS duration_text, m.duration.in_hours() AS duration_hours
                FROM movie m
                ORDER BY m.duration DESC, m.movie_id
                FETCH FIRST 15 ROWS ONLY
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> new AnalyticsResponse.MovieDuration(
                rs.getLong("movie_id"),
                rs.getString("title"),
                rs.getString("duration_text"),
                rs.getBigDecimal("duration_hours")
        ));
    }

    public List<AnalyticsResponse.GenreAudience> findGenreAudience() {
        // Count sales per film and fans per genre separately to avoid multiplying tickets by fans.
        String sql = """
                DECLARE
                    TYPE t_genre_row IS RECORD (
                        genre_id genre.genre_id%TYPE,
                        genre_name genre.name%TYPE,
                        movie_count NUMBER,
                        interested_users NUMBER,
                        tickets_sold NUMBER,
                        total_revenue NUMBER
                    );
                    TYPE t_genre_rows IS TABLE OF t_genre_row INDEX BY PLS_INTEGER;
                    v_rows t_genre_rows;
                    v_json JSON_ARRAY_T := JSON_ARRAY_T();
                    v_item JSON_OBJECT_T;
                BEGIN
                    WITH movie_sales AS (
                        SELECT sc.movie_id, COUNT(*) AS tickets_sold, SUM(t.price) AS revenue
                        FROM ticket t
                        JOIN reserved_seat rs ON rs.reserved_seat_id = t.reserved_seat_id
                        JOIN screening sc ON sc.screening_id = rs.screening_id
                        JOIN reservation r ON r.reservation_id = rs.reservation_id
                        WHERE r.status <> 'CANCELLED'
                        GROUP BY sc.movie_id
                    ), fans AS (
                        SELECT f.column_value AS genre_name, COUNT(DISTINCT u.user_id) AS interested_users
                        FROM app_user u, TABLE(u.favourite_genres) f
                        GROUP BY f.column_value
                    )
                    SELECT g.genre_id, g.name, COUNT(mg.movie_id), NVL(f.interested_users, 0),
                           NVL(SUM(s.tickets_sold), 0), NVL(SUM(s.revenue), 0)
                    BULK COLLECT INTO v_rows
                    FROM genre g
                    LEFT JOIN movie_genre mg ON mg.genre_id = g.genre_id
                    LEFT JOIN movie_sales s ON s.movie_id = mg.movie_id
                    LEFT JOIN fans f ON f.genre_name = g.name
                    GROUP BY g.genre_id, g.name, f.interested_users
                    ORDER BY NVL(SUM(s.tickets_sold), 0) DESC, g.name;

                    FOR i IN 1 .. v_rows.COUNT LOOP
                        v_item := JSON_OBJECT_T();
                        v_item.put('genreId', v_rows(i).genre_id);
                        v_item.put('genreName', v_rows(i).genre_name);
                        v_item.put('movieCount', v_rows(i).movie_count);
                        v_item.put('interestedUsers', v_rows(i).interested_users);
                        v_item.put('ticketsSold', v_rows(i).tickets_sold);
                        v_item.put('totalRevenue', v_rows(i).total_revenue);
                        v_json.append(v_item);
                    END LOOP;
                    ? := v_json.to_clob();
                END;
                """;

        return jdbcTemplate.execute(sql, (CallableStatementCallback<List<AnalyticsResponse.GenreAudience>>) statement -> {
            statement.registerOutParameter(1, Types.CLOB);
            statement.execute();
            Clob result = statement.getClob(1);
            if (result == null) {
                throw new SQLException("Genre audience report returned no JSON document");
            }
            try (Reader reader = result.getCharacterStream()) {
                return objectMapper.readValue(reader, new TypeReference<List<AnalyticsResponse.GenreAudience>>() {});
            } catch (IOException ex) {
                throw new SQLException("Could not parse genre audience report", ex);
            } finally {
                result.free();
            }
        });
    }
}
