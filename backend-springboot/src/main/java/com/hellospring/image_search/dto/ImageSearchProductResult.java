package com.hellospring.image_search.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record ImageSearchProductResult(
        UUID productId,
        UUID variantId,
        String productName,
        String categoryName,
        String sku,
        String size,
        String color,
        BigDecimal price,
        String imageUrl,
        Integer availableQuantity,
        String matchReason
) {
}
