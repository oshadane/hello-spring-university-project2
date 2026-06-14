package com.hellospring.inventory.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record AdjustStockRequest(
        @NotNull
        UUID variantId,

        @NotNull
        @PositiveOrZero
        Integer newAvailableQuantity,

        @NotBlank
        @Size(max = 500)
        String reason
) {
}
