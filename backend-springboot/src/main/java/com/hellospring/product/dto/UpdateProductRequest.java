package com.hellospring.product.dto;

import com.hellospring.product.entity.ProductStatus;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.UUID;

public record UpdateProductRequest(
        UUID categoryId,

        @Size(max = 180)
        String name,

        String description,

        @Positive
        BigDecimal basePrice,

        @Size(max = 120)
        String material,

        @Size(max = 80)
        String fitType,

        @Size(max = 30)
        String targetGender,

        String careInstructions,

        ProductStatus status,

        Boolean isActive
) {
}
