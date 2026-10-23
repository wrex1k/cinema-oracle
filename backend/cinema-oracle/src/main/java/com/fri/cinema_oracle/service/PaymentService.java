package com.fri.cinema_oracle.service;

import com.fri.cinema_oracle.dto.response.PaymentResponse;
import com.fri.cinema_oracle.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final InvoiceService invoiceService;

    public PaymentService(
            PaymentRepository paymentRepository,
            InvoiceService invoiceService
    ) {
        this.paymentRepository = paymentRepository;
        this.invoiceService = invoiceService;
    }

    @Transactional
    public PaymentResponse createPayment(
            Long reservationId,
            BigDecimal amount
    ) {
        Long paymentId = paymentRepository.insertPayment(
                reservationId,
                amount
        );

        invoiceService.createInvoice(paymentId);

        return paymentRepository.findById(paymentId);
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> findByUserId(Long userId) {
        return paymentRepository.findByUserId(userId);
    }
}