package com.fri.cinema_oracle.controller;

import com.fri.cinema_oracle.dto.request.UpdatePasswordRequest;
import com.fri.cinema_oracle.dto.request.UpdateUserRequest;
import com.fri.cinema_oracle.dto.response.InvoiceResponse;
import com.fri.cinema_oracle.dto.response.PaymentResponse;
import com.fri.cinema_oracle.dto.response.UserResponse;
import com.fri.cinema_oracle.security.CustomUserDetails;
import com.fri.cinema_oracle.service.InvoiceService;
import com.fri.cinema_oracle.service.PaymentService;
import com.fri.cinema_oracle.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping({"/users/me", "/api/users/me"})
public class UserController {

    private final UserService userService;
    private final PaymentService paymentService;
    private final InvoiceService invoiceService;

    public UserController(
            UserService userService,
            PaymentService paymentService,
            InvoiceService invoiceService
    ) {
        this.userService = userService;
        this.paymentService = paymentService;
        this.invoiceService = invoiceService;
    }

    @Operation(
            summary = "Get my payments",
            description = "Returns all payments belonging to the authenticated user."
    )
    @GetMapping("/payments")
    public ResponseEntity<List<PaymentResponse>> getPayments(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(
                paymentService.findByUserId(userDetails.getUserId())
        );
    }

    @Operation(
            summary = "Get my invoices",
            description = "Returns all invoices belonging to the authenticated user."
    )
    @GetMapping("/invoices")
    public ResponseEntity<List<InvoiceResponse>> getInvoices(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(
                invoiceService.findByUserId(userDetails.getUserId())
        );
    }

    @Operation(
            summary = "Get my invoice by ID",
            description = "Returns details of a specific invoice belonging to the authenticated user."
    )
    @GetMapping("/invoices/{invoiceId}")
    public ResponseEntity<InvoiceResponse> getInvoiceById(
            @PathVariable Long invoiceId
    ) {
        return ResponseEntity.ok(
                invoiceService.findById(invoiceId)
        );
    }

    @Operation(
            summary = "Update user profile",
            description = "Updates the first name and last name of the authenticated user and returns the updated user details."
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
            description = "Changes the authenticated user's password after validating the current password."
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
