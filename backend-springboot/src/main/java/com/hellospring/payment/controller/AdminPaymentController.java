package com.hellospring.payment.controller;

import com.hellospring.common.response.ApiResponse;
import com.hellospring.order.dto.OrderResponse;
import com.hellospring.payment.dto.*;
import com.hellospring.payment.entity.PaymentMethod;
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
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('OWNER')")
public class AdminPaymentController {

    private final PaymentService paymentService;

    @GetMapping("/payments")
    public ApiResponse<Page<PaymentResponse>> getAdminPayments(
            @RequestParam(required = false) PaymentStatus status,
            @RequestParam(required = false) PaymentMethod method,
            Pageable pageable) {
        Page<PaymentResponse> response = paymentService.getAdminPayments(status, method, pageable);
        return ApiResponse.success("Payments retrieved successfully", response);
    }

    @GetMapping("/payments/{paymentId}")
    public ApiResponse<PaymentResponse> getAdminPayment(@PathVariable UUID paymentId) {
        PaymentResponse response = paymentService.getAdminPayment(paymentId);
        return ApiResponse.success("Payment retrieved successfully", response);
    }

    @PostMapping("/payments/{paymentId}/verify-bank-transfer")
    public ApiResponse<PaymentResponse> verifyBankTransfer(
            @PathVariable UUID paymentId,
            @Valid @RequestBody AdminVerifyBankTransferRequest request) {
        PaymentResponse response = paymentService.verifyBankTransfer(paymentId, request);
        return ApiResponse.success("Bank transfer verified successfully", response);
    }

    @PostMapping("/payments/{paymentId}/reject-bank-transfer")
    public ApiResponse<PaymentResponse> rejectBankTransfer(
            @PathVariable UUID paymentId,
            @Valid @RequestBody AdminRejectBankTransferRequest request) {
        PaymentResponse response = paymentService.rejectBankTransfer(paymentId, request);
        return ApiResponse.success("Bank transfer rejected successfully", response);
    }

    @PutMapping("/orders/{orderId}/handling-status")
    public ApiResponse<OrderResponse> updateOrderHandlingStatus(
            @PathVariable UUID orderId,
            @Valid @RequestBody AdminUpdateOrderHandlingStatusRequest request) {
        OrderResponse response = paymentService.updateOrderHandlingStatus(orderId, request);
        return ApiResponse.success("Order handling status updated successfully", response);
    }
}
