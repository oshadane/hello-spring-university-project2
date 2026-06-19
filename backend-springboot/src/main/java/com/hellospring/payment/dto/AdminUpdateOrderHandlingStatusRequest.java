package com.hellospring.payment.dto;

import com.hellospring.order.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record AdminUpdateOrderHandlingStatusRequest(
        @NotNull(message = "Order status is required")
        OrderStatus status,
        
        String adminNote
) {}
