package com.fri.cinema_oracle.service;

import com.fri.cinema_oracle.dto.response.AuthResponse;
import com.fri.cinema_oracle.dto.response.UserResponse;
import com.fri.cinema_oracle.entity.User;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.sql.Date;
import java.time.LocalDate;
import java.util.Locale;

@Service
public class AuthService {

    private final JdbcTemplate jdbcTemplate;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            JdbcTemplate jdbcTemplate,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.jdbcTemplate = jdbcTemplate;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse register(String firstName, String lastName, String email, String password, LocalDate birthDate) {
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        String normalizedFirstName = firstName.trim();
        String normalizedLastName = lastName.trim();

        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM app_user WHERE email = ?",
                Integer.class,
                normalizedEmail
        );

        if (count != null && count > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email is already registered"
            );
        }

        jdbcTemplate.update(
                "INSERT INTO app_user (first_name, last_name, email, password_hash, birth_date) VALUES (?, ?, ?, ?, ?)",
                normalizedFirstName,
                normalizedLastName,
                normalizedEmail,
                passwordEncoder.encode(password),
                Date.valueOf(birthDate)
        );

        User user = jdbcTemplate.queryForObject(
                "SELECT user_id, first_name, last_name, email, password_hash, birth_date FROM app_user WHERE email = ?",
                (rs, rowNum) -> new User(
                        rs.getLong("user_id"),
                        rs.getString("first_name"),
                        rs.getString("last_name"),
                        rs.getString("email"),
                        rs.getString("password_hash"),
                        rs.getDate("birth_date").toLocalDate()
                ),
                normalizedEmail
        );

        UserDetails userDetails = org.springframework.security.core.userdetails.User.builder()
                .username(normalizedEmail)
                .password(user.getPasswordHash())
                .authorities("ROLE_USER")
                .build();

        String token = jwtService.generateToken(userDetails);

        return new AuthResponse(
                token,
                new UserResponse(
                        user.getFirstName(),
                        user.getLastName(),
                        user.getEmail(),
                        user.getBirthDate()
                )
        );
    }

    public AuthResponse login(String email, String password) {
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        User user;

        try {
            user = jdbcTemplate.queryForObject(
                    "SELECT user_id, first_name, last_name, email, password_hash, birth_date FROM app_user WHERE email = ?",
                    (rs, rowNum) -> new User(
                            rs.getLong("user_id"),
                            rs.getString("first_name"),
                            rs.getString("last_name"),
                            rs.getString("email"),
                            rs.getString("password_hash"),
                            rs.getDate("birth_date").toLocalDate()
                    ),
                    normalizedEmail
            );
        } catch (EmptyResultDataAccessException e) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid login credentials"
            );
        }

        if (user == null || !passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid login credentials"
            );
        }

        UserDetails userDetails = org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPasswordHash())
                .authorities("ROLE_USER")
                .build();

        String token = jwtService.generateToken(userDetails);

        return new AuthResponse(
                token,
                new UserResponse(
                        user.getFirstName(),
                        user.getLastName(),
                        user.getEmail(),
                        user.getBirthDate()
                )
        );
    }
}