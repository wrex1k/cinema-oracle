package com.fri.cinema_oracle.entity;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
public class Payment {

    private Long paymentId;
    private Long reservationId;
    private BigDecimal amount;
    private LocalDateTime paymentDate;
    private String status;

    public Payment() {
    }

    public Payment(
            Long paymentId,
            Long reservationId,
            BigDecimal amount,
            LocalDateTime paymentDate,
            String status
    ) {
        this.paymentId = paymentId;
        this.reservationId = reservationId;
        this.amount = amount;
        this.paymentDate = paymentDate;
        this.status = status;
    }
}