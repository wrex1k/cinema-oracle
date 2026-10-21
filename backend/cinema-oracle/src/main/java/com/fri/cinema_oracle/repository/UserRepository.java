package com.fri.cinema_oracle.repository;

import com.fri.cinema_oracle.entity.User;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class UserRepository {

    private final JdbcTemplate jdbcTemplate;

    public UserRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public User findById(Long id) {
        String sql = """
                SELECT
                    user_id,
                    first_name,
                    last_name,
                    email,
                    password_hash,
                    birth_date
                FROM app_user
                WHERE user_id = ?
                """;

        return jdbcTemplate.queryForObject(
                sql,
                (rs, rowNum) -> new User(
                        rs.getLong("user_id"),
                        rs.getString("first_name"),
                        rs.getString("last_name"),
                        rs.getString("email"),
                        rs.getString("password_hash"),
                        rs.getDate("birth_date").toLocalDate()
                ),
                id
        );
    }

    public int update(Long id, String firstName, String lastName) {
        String sql = """
                UPDATE app_user
                SET first_name = ?, last_name = ?
                WHERE user_id = ?
                """;

        return jdbcTemplate.update(sql, firstName, lastName, id);
    }

    public int updatePassword(Long id, String passwordHash) {
        String sql = """
            UPDATE app_user
            SET password_hash = ?
            WHERE user_id = ?
            """;

        return jdbcTemplate.update(sql, passwordHash, id);
    }
}