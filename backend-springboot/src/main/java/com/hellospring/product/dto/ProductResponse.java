package com.hellospring.product.dto;

import com.hellospring.product.entity.ProductStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record ProductResponse(
        UUID id,
        CategoryResponse category,
        String name,
        String description,
        BigDecimal basePrice,
        String material,
        String fitType,
        String targetGender,
        String careInstructions,
        ProductStatus status,
        Boolean isActive,
        List<ProductVariantResponse> variants,
        List<ProductImageResponse> images,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
