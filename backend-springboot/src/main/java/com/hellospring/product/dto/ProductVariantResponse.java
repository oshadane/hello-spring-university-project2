package com.hellospring.product.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record ProductVariantResponse(
        UUID id,
        String sku,
        String size,
        String color,
        BigDecimal price,
        Integer availableQuantity,
        Integer damagedQuantity,
        Integer reservedQuantity,
        Integer lowStockThreshold,
        Boolean isActive,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
