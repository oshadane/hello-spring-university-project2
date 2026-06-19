package com.hellospring.payment.dto;

import com.hellospring.payment.entity.PaymentMethod;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CreateManualPaymentRequest(
        @NotNull(message = "Order ID is required")
        UUID orderId,
        
        @NotNull(message = "Payment method is required")
        PaymentMethod paymentMethod
) {}
