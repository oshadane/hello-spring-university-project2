package com.hellospring.inventory.dto;

import java.util.UUID;

public record VariantQuantitiesResponse(
        UUID variantId,
        String sku,
        Integer availableQuantity,
        Integer damagedQuantity,
        Integer reservedQuantity,
        Integer lowStockThreshold
) {
}
