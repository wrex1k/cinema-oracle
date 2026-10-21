package com.fri.cinema_oracle.service;

import com.fri.cinema_oracle.dto.request.UpdatePasswordRequest;
import com.fri.cinema_oracle.dto.request.UpdateUserRequest;
import com.fri.cinema_oracle.dto.response.UserResponse;
import com.fri.cinema_oracle.entity.User;
import com.fri.cinema_oracle.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UserResponse update(Long userId, UpdateUserRequest request) {
        int updatedRows = userRepository.update(
                userId,
                request.firstName(),
                request.lastName()
        );

        if (updatedRows == 0) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "User not found"
            );
        }

        User user = userRepository.findById(userId);

        return new UserResponse(
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getBirthDate()
        );
    }

    public UserResponse updatePassword(
            Long userId,
            UpdatePasswordRequest request
    ) {
        User user = userRepository.findById(userId);

        if (!passwordEncoder.matches(
                request.currentPassword(),
                user.getPasswordHash()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Current password is incorrect"
            );
        }

        String newPasswordHash =
                passwordEncoder.encode(request.newPassword());

        userRepository.updatePassword(userId, newPasswordHash);

        return new UserResponse(
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getBirthDate()
        );
    }
}