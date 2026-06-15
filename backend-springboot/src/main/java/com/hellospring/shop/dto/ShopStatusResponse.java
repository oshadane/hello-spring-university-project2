package com.hellospring.shop.dto;

import java.time.LocalDateTime;

public record ShopStatusResponse(
        boolean open,
        String message,
        String openTime,
        String closeTime,
        String timezone,
        String contactNumber,
        String address,
        Integer appointmentSlotDurationMinutes,
        LocalDateTime updatedAt
) {
}
