package com.hellospring.order.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record OrderItemResponse(
        UUID id,
        UUID variantId,
        String productName,
        String categoryName,
        String sku,
        String size,
        String color,
        BigDecimal unitPrice,
        Integer quantity,
        BigDecimal lineTotal,
        String imageUrl,
        LocalDateTime createdAt
) {
}
