package com.fri.cinema_oracle.service;

import com.fri.cinema_oracle.dto.response.InvoiceResponse;
import com.fri.cinema_oracle.repository.InvoiceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;

    public InvoiceService(InvoiceRepository invoiceRepository) {
        this.invoiceRepository = invoiceRepository;
    }

    @Transactional
    public void createInvoice(Long paymentId) {
        invoiceRepository.createInvoice(paymentId);
    }

    @Transactional(readOnly = true)
    public List<InvoiceResponse> findByUserId(Long userId) {
        return invoiceRepository.findByUserId(userId);
    }
}