package com.hellospring.dashboard.dto;

import java.time.LocalDateTime;
import java.util.List;

public record DashboardSummaryResponse(
        ProductDashboardStatsResponse productStats,
        InventoryDashboardStatsResponse inventoryStats,
        AppointmentDashboardStatsResponse appointmentStats,
        NotificationDashboardStatsResponse notificationStats,
        AiDashboardStatsResponse aiStats,
        ShopDashboardStatusResponse shopStatus,
        List<LowStockVariantResponse> lowStockVariants,
        List<RecentActivityResponse> recentActivities,
        LocalDateTime generatedAt
) {
}
