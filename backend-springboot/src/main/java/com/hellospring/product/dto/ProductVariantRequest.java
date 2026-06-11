package com.hellospring.product.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ProductVariantRequest(
        @NotBlank
        @Size(max = 80)
        String sku,

        @Size(max = 30)
        String size,

        @Size(max = 50)
        String color,

        @NotNull
        @Positive
        BigDecimal price,

        @PositiveOrZero
        Integer availableQuantity,

        @PositiveOrZero
        Integer lowStockThreshold
) {
}
