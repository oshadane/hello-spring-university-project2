package com.hellospring.dashboard.dto;

public record NotificationDashboardStatsResponse(
        long totalNotifications,
        long pendingNotifications,
        long sentNotifications,
        long failedNotifications,
        long failedNotificationsToday
) {
}
