package com.hellospring.appointment.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record AppointmentFavoriteSnapshotResponse(
        UUID id,
        UUID variantId,
        String sku,
        String productName,
        String size,
        String color,
        Integer quantityAtBooking,
        Boolean inStockAtBooking,
        LocalDateTime createdAt
) {
}
