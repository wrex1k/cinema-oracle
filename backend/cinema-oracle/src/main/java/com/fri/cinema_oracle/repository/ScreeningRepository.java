package com.fri.cinema_oracle.repository;

import com.fri.cinema_oracle.dto.request.ReserveSeatRequest;
import com.fri.cinema_oracle.dto.response.ScreeningResponse;
import com.fri.cinema_oracle.dto.response.SeatResponse;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.sql.PreparedStatement;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public class ScreeningRepository {

    private final JdbcTemplate jdbcTemplate;

    public ScreeningRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<ScreeningResponse> findAllByDate(LocalDate date) {
        String sql = """
                SELECT
                    s.screening_id,
                    s.movie_id,
                    m.title AS movie_title,
                    s.start_time,
                    s.end_time,
                    a.name AS auditorium_name,
                    s.price
                FROM screening s
                JOIN movie m
                    ON m.movie_id = s.movie_id
                JOIN auditorium a
                    ON a.auditorium_id = s.auditorium_id
                WHERE s.start_time >= ?
                  AND s.start_time < ?
                ORDER BY s.start_time, a.name
                """;

        Timestamp startOfDay = Timestamp.valueOf(date.atStartOfDay());

        Timestamp startOfNextDay = Timestamp.valueOf(date.plusDays(1).atStartOfDay());

        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> new ScreeningResponse(
                        rs.getLong("screening_id"),
                        rs.getLong("movie_id"),
                        rs.getString("movie_title"),
                        rs.getTimestamp("start_time").toLocalDateTime(),
                        rs.getTimestamp("end_time").toLocalDateTime(),
                        rs.getString("auditorium_name"),
                        rs.getBigDecimal("price")
                ),
                startOfDay,
                startOfNextDay
        );
    }

    public Optional<ScreeningResponse> findById(Long screeningId) {
        String sql = """
                SELECT
                    s.screening_id,
                    s.movie_id,
                    m.title AS movie_title,
                    s.start_time,
                    s.end_time,
                    a.name AS auditorium_name,
                    s.price
                FROM screening s
                JOIN movie m
                    ON m.movie_id = s.movie_id
                JOIN auditorium a
                    ON a.auditorium_id = s.auditorium_id
                WHERE s.screening_id = ?
                """;

        List<ScreeningResponse> results = jdbcTemplate.query(
                sql,
                (rs, rowNum) -> new ScreeningResponse(
                        rs.getLong("screening_id"),
                        rs.getLong("movie_id"),
                        rs.getString("movie_title"),
                        rs.getTimestamp("start_time").toLocalDateTime(),
                        rs.getTimestamp("end_time").toLocalDateTime(),
                        rs.getString("auditorium_name"),
                        rs.getBigDecimal("price")
                ),
                screeningId
        );

        return results.stream().findFirst();
    }

    public List<SeatResponse> findAvailableSeats(Long screeningId) {
        String sql = """
                SELECT
                    s.seat_id,
                    s.auditorium_id,
                    s.row_number,
                    s.seat_number
                FROM screening sc
                JOIN seat s
                    ON s.auditorium_id = sc.auditorium_id
                WHERE sc.screening_id = ?
                  AND NOT EXISTS (
                      SELECT 1
                      FROM reserved_seat rs
                      JOIN reservation r
                          ON r.reservation_id = rs.reservation_id
                         AND r.screening_id = rs.screening_id
                      WHERE rs.screening_id = sc.screening_id
                        AND rs.seat_id = s.seat_id
                        AND r.status IN ('CREATED', 'CONFIRMED')
                  )
                ORDER BY s.row_number, s.seat_number
                """;

        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> new SeatResponse(
                        rs.getLong("seat_id"),
                        rs.getLong("auditorium_id"),
                        rs.getInt("row_number"),
                        rs.getInt("seat_number")
                ),
                screeningId
        );
    }

    public boolean existsScreening(Long screeningId) {
        String sql = """
                SELECT COUNT(*)
                FROM screening
                WHERE screening_id = ?
                """;

        Integer count = jdbcTemplate.queryForObject(
                sql,
                Integer.class,
                screeningId
        );

        return count != null && count > 0;
    }

    public boolean existsSeat(
            Long screeningId,
            Integer rowNumber,
            Integer seatNumber
    ) {
        String sql = """
                SELECT COUNT(*)
                FROM screening sc
                JOIN seat s
                    ON s.auditorium_id = sc.auditorium_id
                WHERE sc.screening_id = ?
                  AND s.row_number = ?
                  AND s.seat_number = ?
                """;

        Integer count = jdbcTemplate.queryForObject(
                sql,
                Integer.class,
                screeningId,
                rowNumber,
                seatNumber
        );

        return count != null && count > 0;
    }

    public boolean isSeatReserved(
            Long screeningId,
            Integer rowNumber,
            Integer seatNumber
    ) {
        String sql = """
                SELECT COUNT(*)
                FROM reserved_seat rs
                JOIN seat s
                    ON s.seat_id = rs.seat_id
                WHERE rs.screening_id = ?
                  AND s.row_number = ?
                  AND s.seat_number = ?
                """;

        Integer count = jdbcTemplate.queryForObject(
                sql,
                Integer.class,
                screeningId,
                rowNumber,
                seatNumber
        );

        return count != null && count > 0;
    }

    public BigDecimal getScreeningPrice(Long screeningId) {
        String sql = """
            SELECT price
            FROM screening
            WHERE screening_id = ?
            """;

        return jdbcTemplate.queryForObject(
                sql,
                BigDecimal.class,
                screeningId
        );
    }

    public Long reserveSeats(
            Long screeningId,
            Long userId,
            List<ReserveSeatRequest> requests
    ) {
        String reservationSql = """
            INSERT INTO reservation (user_id, screening_id)
            VALUES (?, ?)
            """;

        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    reservationSql,
                    new String[]{"RESERVATION_ID"}
            );

            ps.setLong(1, userId);
            ps.setLong(2, screeningId);

            return ps;
        }, keyHolder);

        Number key = keyHolder.getKey();

        if (key == null) {
            throw new IllegalStateException(
                    "Failed to retrieve the reservation ID."
            );
        }

        Long reservationId = key.longValue();

        String seatSql = """
            INSERT INTO reserved_seat (
                reservation_id,
                screening_id,
                seat_id,
                auditorium_id
            )
            SELECT ?, sc.screening_id, s.seat_id, sc.auditorium_id
            FROM screening sc
            JOIN seat s
                ON s.auditorium_id = sc.auditorium_id
            WHERE sc.screening_id = ?
              AND s.row_number = ?
              AND s.seat_number = ?
              AND NOT EXISTS (
                  SELECT 1
                  FROM reserved_seat rs
                  WHERE rs.screening_id = sc.screening_id
                    AND rs.seat_id = s.seat_id
              )
            """;

        for (ReserveSeatRequest request : requests) {
            int inserted = jdbcTemplate.update(
                    seatSql,
                    reservationId,
                    screeningId,
                    request.rowNumber(),
                    request.seatNumber()
            );

            if (inserted == 0) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "A selected seat is unavailable."
                );
            }
        }

        return reservationId;
    }
}
