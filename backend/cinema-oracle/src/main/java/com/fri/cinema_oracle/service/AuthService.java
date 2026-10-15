
package com.fri.cinema_oracle.service;

import com.fri.cinema_oracle.dto.response.AuthResponse;
import com.fri.cinema_oracle.entity.Customer;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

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

    public AuthResponse register(String firstName, String lastName, String email, String password) {
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        String normalizedFirstName = firstName.trim();
        String normalizedLastName = lastName.trim();

        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM customer WHERE email = ?",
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
                "INSERT INTO customer (first_name, last_name, email, password_hash) VALUES (?, ?, ?, ?)",
                normalizedFirstName,
                normalizedLastName,
                normalizedEmail,
                passwordEncoder.encode(password)
        );

        Customer customer = jdbcTemplate.queryForObject(
                "SELECT customer_id, first_name, last_name, email, password_hash FROM customer WHERE email = ?",
                (rs, rowNum) -> new Customer(
                        rs.getLong("customer_id"),
                        rs.getString("first_name"),
                        rs.getString("last_name"),
                        rs.getString("email"),
                        rs.getString("password_hash")
                ),
                normalizedEmail
        );

        UserDetails userDetails = User.builder()
                .username(normalizedEmail)
                .password(customer != null ? customer.getPasswordHash() : "")
                .authorities("ROLE_CUSTOMER")
                .build();

        String token = jwtService.generateToken(userDetails);

        return new AuthResponse(
                token,
                customer.getCustomerId(),
                customer.getEmail(),
                customer.getFirstName(),
                customer.getLastName()
        );
    }

    public AuthResponse login(String email, String password) {
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        Customer customer;

        try {
            customer = jdbcTemplate.queryForObject(
                    "SELECT customer_id, first_name, last_name, email, password_hash FROM customer WHERE email = ?",
                    (rs, rowNum) -> new Customer(
                            rs.getLong("customer_id"),
                            rs.getString("first_name"),
                            rs.getString("last_name"),
                            rs.getString("email"),
                            rs.getString("password_hash")
                    ),
                    normalizedEmail
            );
        } catch (EmptyResultDataAccessException e) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid login credentials"
            );
        }

        if (customer == null || !passwordEncoder.matches(password, customer.getPasswordHash())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid login credentials"
            );
        }

        UserDetails userDetails = User.builder()
                .username(customer.getEmail())
                .password(customer.getPasswordHash())
                .authorities("ROLE_CUSTOMER")
                .build();

        String token = jwtService.generateToken(userDetails);

        return new AuthResponse(
                token,
                customer.getCustomerId(),
                customer.getEmail(),
                customer.getFirstName(),
                customer.getLastName()
        );
    }
}