package com.fri.cinema_oracle.controller;

import com.fri.cinema_oracle.dto.request.UpdatePasswordRequest;
import com.fri.cinema_oracle.dto.request.UpdateUserRequest;
import com.fri.cinema_oracle.dto.response.UserResponse;
import com.fri.cinema_oracle.security.CustomUserDetails;
import com.fri.cinema_oracle.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/users/me")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @Operation(
            summary = "Update user profile",
            description = "Updates the first name and last name of the authenticated user and returns the updated user details, including first name, last name, and email address."
    )
    @PatchMapping
    public ResponseEntity<UserResponse> update(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody UpdateUserRequest request
    ) {
        return ResponseEntity.ok(
                userService.update(userDetails.getUserId(), request)
        );
    }

    @Operation(
            summary = "Change user password",
            description = "Changes the authenticated user's password after validating the current password and returns the user's details, including first name, last name, and email address."
    )
    @PatchMapping("/change-password")
    public ResponseEntity<UserResponse> updatePassword(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody UpdatePasswordRequest request
    ) {
        return ResponseEntity.ok(
                userService.updatePassword(
                        userDetails.getUserId(),
                        request
                )
        );
    }
}