package com.fri.cinema_oracle.service;

import com.fri.cinema_oracle.dto.response.InvoiceResponse;
import com.fri.cinema_oracle.repository.InvoiceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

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

    @Transactional(readOnly = true)
    public InvoiceResponse findById(Long invoiceId) {
        return invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Invoice not found."
                ));
    }
}
