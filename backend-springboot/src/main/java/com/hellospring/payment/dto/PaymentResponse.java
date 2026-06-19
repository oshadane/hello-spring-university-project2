package com.hellospring.payment.dto;

import com.hellospring.payment.entity.PaymentMethod;
import com.hellospring.payment.entity.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record PaymentResponse(
        UUID id,
        UUID orderId,
        UUID customerId,
        PaymentMethod paymentMethod,
        PaymentStatus status,
        BigDecimal amount,
        String currency,
        String bankTransferReference,
        String bankSlipImageUrl,
        String adminNote,
        String rejectionReason,
        UUID verifiedBy,
        LocalDateTime verifiedAt,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        LocalDateTime cancelledAt
) {}
