package com.fri.cinema_oracle.repository;

import com.fri.cinema_oracle.entity.Movie;
import org.springframework.data.domain.Pageable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

@Repository
public class MovieRepository {

    private final JdbcTemplate jdbcTemplate;

    private final RowMapper<Movie> movieRowMapper = this::mapMovie;

    public MovieRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Movie> findAll(Pageable pageable) {
        String sql = """
                SELECT m.movie_id,
                       m.title,
                       m.description,
                       m.release_date,
                       m.duration.minutes AS duration_minutes,
                       m.poster,
                       ROUND(r.average_rating, 1) AS average_rating
                FROM movie m
                LEFT JOIN (
                    SELECT movie_id, AVG(rating) AS average_rating
                    FROM review
                    GROUP BY movie_id
                ) r ON r.movie_id = m.movie_id
                ORDER BY m.movie_id
                OFFSET ? ROWS FETCH NEXT ? ROWS ONLY
                """;

        return queryMovies(sql, pageable);
    }

    public Optional<Movie> findById(Long id) {
        String sql = """
                SELECT m.movie_id,
                       m.title,
                       m.description,
                       m.release_date,
                       m.duration.minutes AS duration_minutes,
                       m.poster,
                       NULL AS average_rating
                FROM movie m
                WHERE m.movie_id = ?
                """;

        return jdbcTemplate.query(sql, movieRowMapper, id)
                .stream()
                .findFirst();
    }

    public List<Movie> findTopRated(Pageable pageable) {
        String sql = """
                SELECT m.movie_id,
                       m.title,
                       m.description,
                       m.release_date,
                       m.duration.minutes AS duration_minutes,
                       m.poster,
                       ROUND(r.average_rating, 1) AS average_rating
                FROM movie m
                LEFT JOIN (
                    SELECT movie_id, AVG(rating) AS average_rating
                    FROM review
                    GROUP BY movie_id
                ) r ON r.movie_id = m.movie_id
                ORDER BY COALESCE(r.average_rating, 0) DESC, m.movie_id
                OFFSET ? ROWS FETCH NEXT ? ROWS ONLY
                """;

        return queryMovies(sql, pageable);
    }

    public List<Movie> findNewest(Pageable pageable) {
        String sql = """
                SELECT m.movie_id,
                       m.title,
                       m.description,
                       m.release_date,
                       m.duration.minutes AS duration_minutes,
                       m.poster,
                       ROUND(r.average_rating, 1) AS average_rating
                FROM movie m
                LEFT JOIN (
                    SELECT movie_id, AVG(rating) AS average_rating
                    FROM review
                    GROUP BY movie_id
                ) r ON r.movie_id = m.movie_id
                ORDER BY m.release_date DESC, m.movie_id DESC
                OFFSET ? ROWS FETCH NEXT ? ROWS ONLY
                """;

        return queryMovies(sql, pageable);
    }

    private List<Movie> queryMovies(String sql, Pageable pageable) {
        return jdbcTemplate.query(
                sql,
                movieRowMapper,
                pageable.getOffset(),
                pageable.getPageSize()
        );
    }

    private Movie mapMovie(ResultSet rs, int rowNum) throws SQLException {
        Double averageRating = rs.getObject("average_rating") == null
                ? null
                : rs.getDouble("average_rating");

        return new Movie(
                rs.getLong("movie_id"),
                rs.getString("title"),
                rs.getString("description"),
                rs.getTimestamp("release_date").toLocalDateTime(),
                rs.getInt("duration_minutes"),
                rs.getBytes("poster"),
                averageRating
        );
    }
}
