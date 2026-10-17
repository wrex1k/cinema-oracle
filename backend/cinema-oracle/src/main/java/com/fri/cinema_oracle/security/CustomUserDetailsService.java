package com.fri.cinema_oracle.security;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final JdbcTemplate jdbcTemplate;

    public CustomUserDetailsService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {

        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        return jdbcTemplate.query(
                """
                SELECT user_id, email, password_hash
                FROM app_user
                WHERE email = ?
                """,
                rs -> {
                    if (!rs.next()) {
                        throw new UsernameNotFoundException("User not found");
                    }

                    return new CustomUserDetails(
                            rs.getLong("user_id"),
                            rs.getString("email"),
                            rs.getString("password_hash"),
                            List.of(new SimpleGrantedAuthority("ROLE_USER"))
                    );
                },
                normalizedEmail
        );
    }
}