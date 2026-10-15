package com.fri.cinema_oracle.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final JdbcTemplate jdbcTemplate;

    public CustomUserDetailsService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        return jdbcTemplate.query(
                "SELECT email, password_hash FROM customer WHERE email = ?",
                rs -> {
                    if (!rs.next()) {
                        throw new UsernameNotFoundException("User not found");
                    }

                    return User.builder()
                            .username(rs.getString("email"))
                            .password(rs.getString("password_hash"))
                            .authorities("ROLE_CUSTOMER")
                            .build();
                },
                normalizedEmail
        );
    }
}