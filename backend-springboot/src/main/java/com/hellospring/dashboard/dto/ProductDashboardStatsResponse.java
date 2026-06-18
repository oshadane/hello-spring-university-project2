package com.hellospring.dashboard.dto;

public record ProductDashboardStatsResponse(
        long totalProducts,
        long activeProducts,
        long draftProducts,
        long outOfStockProducts,
        long deactivatedProducts,
        long totalCategories,
        long totalVariants,
        long activeVariants
) {
}
