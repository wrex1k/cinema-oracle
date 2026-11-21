package com.fri.cinema_oracle.dto.response;

import java.time.LocalDateTime;

public record InvoiceResponse(
        Long invoiceId,
        Long paymentId,
        String invoiceNumber,
        LocalDateTime issueDate,
        String status,
        LocalDateTime cancelledAt,
        String invoiceXml
) {
}
