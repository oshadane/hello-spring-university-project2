package com.hellospring.inventory.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record StockInRequest(
        @NotNull
        UUID variantId,

        @NotNull
        @Positive
        Integer quantity,

        @Size(max = 500)
        String reason
) {
}
