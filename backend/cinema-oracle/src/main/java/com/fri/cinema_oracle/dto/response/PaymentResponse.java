package com.fri.cinema_oracle.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentResponse(
        Long paymentId,
        Long reservationId,
        Long invoiceId,
        BigDecimal amount,
        String currency,
        String status,
        LocalDateTime paymentDate
) {
}