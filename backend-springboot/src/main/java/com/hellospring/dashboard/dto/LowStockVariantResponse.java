package com.hellospring.dashboard.dto;

import java.util.UUID;

public record LowStockVariantResponse(
        UUID variantId,
        UUID productId,
        String productName,
        String sku,
        String size,
        String color,
        Integer availableQuantity,
        Integer damagedQuantity
) {
}
