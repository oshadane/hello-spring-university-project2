package com.hellospring.dashboard.dto;

public record InventoryDashboardStatsResponse(
        long totalAvailableQuantity,
        long totalDamagedQuantity,
        long lowStockVariantCount,
        long outOfStockVariantCount,
        long stockMovementCountToday,
        long stockInCountToday,
        long stockOutCountToday,
        long damagedCountToday
) {
}
