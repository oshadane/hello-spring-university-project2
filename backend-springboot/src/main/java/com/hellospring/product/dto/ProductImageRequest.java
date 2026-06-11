package com.hellospring.product.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record ProductImageRequest(
        @NotBlank
        String imageUrl,

        @Size(max = 180)
        String altText,

        @PositiveOrZero
        Integer sortOrder,

        Boolean isPrimary
) {
}
