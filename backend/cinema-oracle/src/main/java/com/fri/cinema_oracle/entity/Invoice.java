package com.fri.cinema_oracle.entity;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class Invoice {

    private Long invoiceId;
    private Long paymentId;
    private String invoiceNumber;
    private LocalDateTime issueDate;
    private String status;
    private LocalDateTime cancelledAt;
    private String invoiceXml;

    public Invoice() {
    }

    public Invoice(
            Long invoiceId,
            Long paymentId,
            String invoiceNumber,
            LocalDateTime issueDate,
            String status,
            LocalDateTime cancelledAt,
            String invoiceXml
    ) {
        this.invoiceId = invoiceId;
        this.paymentId = paymentId;
        this.invoiceNumber = invoiceNumber;
        this.issueDate = issueDate;
        this.status = status;
        this.cancelledAt = cancelledAt;
        this.invoiceXml = invoiceXml;
    }
}