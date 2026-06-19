package com.hellospring.payment.controller;

import com.hellospring.common.response.ApiResponse;
import com.hellospring.payment.dto.CreateManualPaymentRequest;
import com.hellospring.payment.dto.PaymentResponse;
import com.hellospring.payment.dto.SubmitBankTransferRequest;
import com.hellospring.payment.entity.PaymentStatus;
import com.hellospring.payment.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/manual")
    public ApiResponse<PaymentResponse> createManualPayment(@Valid @RequestBody CreateManualPaymentRequest request) {
        PaymentResponse response = paymentService.createManualPayment(request);
        return ApiResponse.success("Payment created successfully", response);
    }

    @PostMapping("/{paymentId}/bank-transfer")
    public ApiResponse<PaymentResponse> submitBankTransfer(
            @PathVariable UUID paymentId,
            @Valid @RequestBody SubmitBankTransferRequest request) {
        PaymentResponse response = paymentService.submitBankTransfer(paymentId, request);
        return ApiResponse.success("Bank transfer submitted successfully", response);
    }

    @GetMapping("/my")
    public ApiResponse<Page<PaymentResponse>> getMyPayments(
            @RequestParam(required = false) PaymentStatus status,
            Pageable pageable) {
        Page<PaymentResponse> response = paymentService.getMyPayments(status, pageable);
        return ApiResponse.success("Payments retrieved successfully", response);
    }

    @GetMapping("/{paymentId}")
    public ApiResponse<PaymentResponse> getMyPayment(@PathVariable UUID paymentId) {
        PaymentResponse response = paymentService.getMyPayment(paymentId);
        return ApiResponse.success("Payment retrieved successfully", response);
    }
}
