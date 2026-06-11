package com.hellospring.product.dto;

import com.hellospring.product.entity.ProductStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record CreateProductRequest(
        @NotNull
        UUID categoryId,

        @NotBlank
        @Size(max = 180)
        String name,

        String description,

        @NotNull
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

        List<@Valid ProductVariantRequest> variants,

        List<@Valid ProductImageRequest> images
) {
}
