package com.fri.cinema_oracle.repository;

import com.fri.cinema_oracle.dto.response.InvoiceResponse;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.util.List;

@Repository
public class InvoiceRepository {

    private final JdbcTemplate jdbcTemplate;

    public InvoiceRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public void createInvoice(Long paymentId) {
        jdbcTemplate.update(
                "BEGIN create_invoice(?); END;",
                paymentId
        );
    }

    public List<InvoiceResponse> findByUserId(Long userId) {
        String sql = """
                SELECT
                    i.invoice_id,
                    i.payment_id,
                    i.invoice_number,
                    i.issue_date,
                    i.status,
                    i.cancelled_at
                FROM invoice i
                JOIN payment p ON p.payment_id = i.payment_id
                JOIN reservation r ON r.reservation_id = p.reservation_id
                WHERE r.user_id = ?
                ORDER BY i.issue_date DESC
                """;

        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> {
                    Timestamp cancelledAt = rs.getTimestamp("cancelled_at");

                    return new InvoiceResponse(
                            rs.getLong("invoice_id"),
                            rs.getLong("payment_id"),
                            rs.getString("invoice_number"),
                            rs.getTimestamp("issue_date").toLocalDateTime(),
                            rs.getString("status"),
                            cancelledAt == null
                                    ? null
                                    : cancelledAt.toLocalDateTime()
                    );
                },
                userId
        );
    }
}