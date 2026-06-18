package com.hellospring.image_search.dto;

import com.hellospring.image_search.entity.ImageSearchStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record ImageSearchLogResponse(
        UUID id,
        UUID customerId,
        String guestSessionId,
        String originalFilename,
        String contentType,
        Long fileSizeBytes,
        String predictedLabel,
        BigDecimal confidence,
        ImageSearchStatus status,
        String errorMessage,
        LocalDateTime createdAt
) {
}
