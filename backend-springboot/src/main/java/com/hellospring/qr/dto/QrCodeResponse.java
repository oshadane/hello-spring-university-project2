package com.hellospring.qr.dto;

import com.hellospring.qr.entity.QrCodeStatus;
import java.time.LocalDateTime;
import java.util.UUID;

public record QrCodeResponse(
        UUID id,
        UUID variantId,
        String sku,
        String publicToken,
        String qrContent,
        String imageUrl,
        QrCodeStatus status,
        UUID generatedBy,
        LocalDateTime printedAt,
        LocalDateTime createdAt
) {
}
