package com.hellospring.product.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record ProductImageResponse(
        UUID id,
        String imageUrl,
        String altText,
        Integer sortOrder,
        Boolean isPrimary,
        LocalDateTime createdAt
) {
}
