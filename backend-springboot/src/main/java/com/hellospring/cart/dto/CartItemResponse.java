package com.hellospring.cart.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record CartItemResponse(
        UUID id,
        UUID variantId,
        UUID productId,
        String productName,
        String categoryName,
        String sku,
        String size,
        String color,
        Integer quantity,
        BigDecimal unitPrice,
        BigDecimal lineTotal,
        String imageUrl,
        Integer availableQuantity,
        Boolean inStock,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
