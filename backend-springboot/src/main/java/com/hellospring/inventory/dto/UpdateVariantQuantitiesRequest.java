package com.hellospring.inventory.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record UpdateVariantQuantitiesRequest(
        @NotNull
        UUID variantId,

        @NotNull
        @PositiveOrZero
        Integer availableQuantity,

        @NotNull
        @PositiveOrZero
        Integer damagedQuantity,

        @NotNull
        @PositiveOrZero
        Integer reservedQuantity,

        @NotNull
        @PositiveOrZero
        Integer lowStockThreshold,

        @NotBlank
        @Size(max = 500)
        String reason
) {
}
