package com.fri.cinema_oracle.repository;

import com.fri.cinema_oracle.dto.response.PaymentResponse;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.sql.PreparedStatement;
import java.util.List;

@Repository
public class PaymentRepository {

    private final JdbcTemplate jdbcTemplate;

    private final RowMapper<PaymentResponse> paymentRowMapper = (rs, rowNum) -> {
        long invoiceIdValue = rs.getLong("invoice_id");
        Long invoiceId = rs.wasNull() ? null : invoiceIdValue;

        return new PaymentResponse(
                rs.getLong("payment_id"),
                rs.getLong("reservation_id"),
                invoiceId,
                rs.getBigDecimal("amount"),
                "EUR",
                rs.getString("status"),
                rs.getTimestamp("payment_date").toLocalDateTime()
        );
    };

    public PaymentRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Long insertPayment(Long reservationId, BigDecimal amount) {
        String sql = """
                INSERT INTO payment (
                    reservation_id,
                    amount,
                    status
                )
                VALUES (?, ?, 'PAID')
                """;

        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    sql,
                    new String[]{"PAYMENT_ID"}
            );

            ps.setLong(1, reservationId);
            ps.setBigDecimal(2, amount);

            return ps;
        }, keyHolder);

        Number key = keyHolder.getKey();

        if (key == null) {
            throw new IllegalStateException(
                    "Failed to retrieve the payment ID."
            );
        }

        return key.longValue();
    }

    public PaymentResponse findById(Long paymentId) {
        String sql = """
                SELECT
                    p.payment_id,
                    p.reservation_id,
                    p.amount,
                    p.payment_date,
                    p.status,
                    i.invoice_id
                FROM payment p
                LEFT JOIN invoice i ON i.payment_id = p.payment_id
                WHERE p.payment_id = ?
                """;

        return jdbcTemplate.queryForObject(
                sql,
                paymentRowMapper,
                paymentId
        );
    }

    public List<PaymentResponse> findByUserId(Long userId) {
        String sql = """
                SELECT
                    p.payment_id,
                    p.reservation_id,
                    p.amount,
                    p.payment_date,
                    p.status,
                    i.invoice_id
                FROM payment p
                JOIN reservation r ON r.reservation_id = p.reservation_id
                LEFT JOIN invoice i ON i.payment_id = p.payment_id
                WHERE r.user_id = ?
                ORDER BY p.payment_date DESC
                """;

        return jdbcTemplate.query(
                sql,
                paymentRowMapper,
                userId
        );
    }
}