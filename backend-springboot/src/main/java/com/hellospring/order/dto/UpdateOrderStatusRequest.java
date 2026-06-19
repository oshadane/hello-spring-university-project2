package com.hellospring.order.dto;

import com.hellospring.order.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateOrderStatusRequest(
        @NotNull(message = "Status must not be null")
        OrderStatus status
) {
}
