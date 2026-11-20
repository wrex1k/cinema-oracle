package com.fri.cinema_oracle.repository;

import com.fri.cinema_oracle.entity.Review;
import org.springframework.data.domain.Pageable;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Types;
import java.util.List;

@Repository
public class    ReviewRepository {

    private final JdbcTemplate jdbcTemplate;

    private static final String REVIEW_SELECT = """
            SELECT r.review_id,
                   r.movie_id,
                   r.user_id,
                   u.first_name || ' ' || u.last_name AS reviewer_name,
                   r.rating,
                   r.review_text,
                   r.review_date
            FROM review r
            JOIN app_user u ON u.user_id = r.user_id
            """;

    public ReviewRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Review> findAll(Long movieId, Pageable pageable) {
        String sql = REVIEW_SELECT + """
                WHERE r.movie_id = ?
                ORDER BY r.review_date DESC, r.review_id DESC
                OFFSET ? ROWS FETCH NEXT ? ROWS ONLY
                """;

        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> mapReview(rs),
                movieId,
                pageable.getOffset(),
                pageable.getPageSize()
        );
    }

    public Review findById(Long movieId, Long reviewId) {
        String sql = REVIEW_SELECT + """
            WHERE r.movie_id = ?
              AND r.review_id = ?
            """;

        List<Review> reviews = jdbcTemplate.query(
                sql,
                (rs, rowNum) -> mapReview(rs),
                movieId,
                reviewId
        );

        return reviews.isEmpty() ? null : reviews.getFirst();
    }

    public boolean existsByMovieAndUser(Long movieId, Long userId) {
        String sql = """
            SELECT CASE WHEN EXISTS (
                SELECT 1
                FROM review r
                WHERE r.movie_id = ?
                  AND r.user_id = ?
            ) THEN 1 ELSE 0 END
            FROM dual
            """;

        return Boolean.TRUE.equals(jdbcTemplate.queryForObject(
                sql,
                Boolean.class,
                movieId,
                userId
        ));
    }

    public double findGlobalAverageRating() {
        String sql = """
            SELECT NVL(AVG(rating), 0)
            FROM review
            """;

        return jdbcTemplate.queryForObject(sql, Double.class);
    }

    public double findAverageRating(Long movieId) {
        String sql = """
            SELECT NVL(AVG(rating), 0)
            FROM review
            WHERE movie_id = ?
            """;

        return jdbcTemplate.queryForObject(sql, Double.class, movieId);
    }

    public long countByMovieId(Long movieId) {
        String sql = """
            SELECT COUNT(*)
            FROM review
            WHERE movie_id = ?
            """;

        return jdbcTemplate.queryForObject(sql, Long.class, movieId);
    }

    public Review create(Long movieId, Long userId, Integer rating, String text) {
        String insertSql = """
                BEGIN
                    INSERT INTO review (
                        movie_id, user_id, rating, review_text
                    )
                    VALUES (?, ?, ?, ?)
                    RETURNING review_id INTO ?;
                END;
                """;

        Long reviewId = jdbcTemplate.execute(
                (ConnectionCallback<Long>) connection -> {
                    try (var statement = connection.prepareCall(insertSql)) {
                        statement.setLong(1, movieId);
                        statement.setLong(2, userId);
                        statement.setDouble(3, rating);
                        statement.setString(4, text);
                        statement.registerOutParameter(5, Types.NUMERIC);

                        statement.execute();

                        long id = statement.getLong(5);
                        return statement.wasNull() ? null : id;
                    }
                }
        );

        String selectSql = REVIEW_SELECT + """
                WHERE r.review_id = ?
                """;

        return jdbcTemplate.queryForObject(
                selectSql,
                (rs, rowNum) -> mapReview(rs),
                reviewId
        );
    }

    public Review update(
            Long movieId,
            Long reviewId,
            Long userId,
            Integer rating,
            String text
    ) {
        StringBuilder sql = new StringBuilder("UPDATE review SET ");
        List<Object> params = new java.util.ArrayList<>();
        List<String> updates = new java.util.ArrayList<>();

        if (rating != null) {
            updates.add("rating = ?");
            params.add(rating);
        }

        if (text != null) {
            updates.add("review_text = ?");
            params.add(text);
        }

        if (updates.isEmpty()) {
            return null;
        }

        sql.append(String.join(", ", updates));
        sql.append("""
             WHERE review_id = ?
               AND movie_id = ?
               AND user_id = ?
            """);

        params.add(reviewId);
        params.add(movieId);
        params.add(userId);

        int updated = jdbcTemplate.update(sql.toString(), params.toArray());

        if (updated == 0) {
            return null;
        }

        return jdbcTemplate.queryForObject(
                REVIEW_SELECT + """
                    WHERE r.review_id = ?
                      AND r.movie_id = ?
                    """,
                (rs, rowNum) -> mapReview(rs),
                reviewId,
                movieId
        );
    }

    public boolean delete(Long movieId, Long reviewId, Long userId) {
        String sql = """
            DELETE FROM review
            WHERE review_id = ?
              AND movie_id = ?
              AND user_id = ?
            """;

        return jdbcTemplate.update(sql, reviewId, movieId, userId) > 0;
    }

    private Review mapReview(ResultSet rs) throws SQLException {
        return new Review(
                rs.getLong("review_id"),
                rs.getLong("movie_id"),
                rs.getLong("user_id"),
                rs.getString("reviewer_name"),
                rs.getInt("rating"),
                rs.getString("review_text"),
                rs.getTimestamp("review_date").toLocalDateTime()
        );
    }
}