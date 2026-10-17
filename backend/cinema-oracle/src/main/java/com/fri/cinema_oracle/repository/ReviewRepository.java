package com.fri.cinema_oracle.repository;

import com.fri.cinema_oracle.entity.Review;
import org.springframework.data.domain.Pageable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.PreparedStatementCreator;
import org.springframework.stereotype.Repository;

import java.sql.Types;
import java.util.List;

@Repository
public class ReviewRepository {

    private final JdbcTemplate jdbcTemplate;

    public ReviewRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Review> findAll(Long movieId, Pageable pageable) {
        String sql = """
                SELECT r.review_id,
                       r.movie_id,
                       r.user_id,
                       u.first_name || ' ' || u.last_name AS reviewer_name,
                       r.rating,
                       r.review_text,
                       r.review_date
                FROM review r
                JOIN app_user u ON u.user_id = r.user_id
                WHERE r.movie_id = ?
                ORDER BY r.review_date DESC, r.review_id DESC
                OFFSET ? ROWS FETCH NEXT ? ROWS ONLY
                """;

        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> new Review(
                        rs.getLong("review_id"),
                        rs.getLong("movie_id"),
                        rs.getLong("user_id"),
                        rs.getString("reviewer_name"),
                        rs.getDouble("rating"),
                        rs.getString("review_text"),
                        rs.getTimestamp("review_date").toLocalDateTime()
                ),
                movieId,
                pageable.getOffset(),
                pageable.getPageSize()
        );
    }
}