package com.hellospring.favorite.dto;

import com.hellospring.favorite.entity.FavoriteSource;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record FavoriteResponse(
        UUID id,
        UUID customerId,
        UUID variantId,
        UUID productId,
        String productName,
        String sku,
        String size,
        String color,
        BigDecimal price,
        Integer availableQuantity,
        String imageUrl,
        FavoriteSource source,
        LocalDateTime createdAt
) {
}
