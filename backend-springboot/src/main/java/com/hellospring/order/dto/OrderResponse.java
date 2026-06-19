package com.hellospring.order.dto;

import com.hellospring.order.entity.OrderStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record OrderResponse(
        UUID id,
        String orderNumber,
        UUID customerId,
        OrderStatus status,
        BigDecimal subtotal,
        BigDecimal totalAmount,
        String customerNote,
        List<OrderItemResponse> items,
        Integer totalItems,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        LocalDateTime cancelledAt
) {
}
