package com.fri.cinema_oracle.dto.request;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdatePasswordRequest(

        @NotBlank(message = "Current password is required")
        String currentPassword,

        @NotBlank(message = "New password is required")
        @Size(min = 8, message = "Password must contain at least 8 characters")
        String newPassword,

        @NotBlank(message = "Password confirmation is required")
        String confirmNewPassword

) {

    @AssertTrue(message = "New passwords do not match")
    public boolean isPasswordMatching() {
        return newPassword != null
                && newPassword.equals(confirmNewPassword);
    }

    @AssertTrue(message = "New password must differ from current password")
    public boolean isPasswordDifferent() {
        return currentPassword != null
                && newPassword != null
                && !currentPassword.equals(newPassword);
    }
}