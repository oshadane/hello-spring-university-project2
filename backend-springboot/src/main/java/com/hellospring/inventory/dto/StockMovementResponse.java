package com.hellospring.inventory.dto;

import com.hellospring.inventory.entity.StockMovementType;
import java.time.LocalDateTime;
import java.util.UUID;

public record StockMovementResponse(
        UUID id,
        UUID variantId,
        String sku,
        StockMovementType movementType,
        Integer quantity,
        String reason,
        UUID performedBy,
        LocalDateTime createdAt
) {
}
