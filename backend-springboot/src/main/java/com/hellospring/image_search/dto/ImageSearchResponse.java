package com.hellospring.image_search.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record ImageSearchResponse(
        UUID searchLogId,
        String predictedLabel,
        BigDecimal confidence,
        List<ImageSearchProductResult> results,
        LocalDateTime createdAt
) {
}
