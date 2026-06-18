package com.hellospring.dashboard.dto;

public record ShopDashboardStatusResponse(
        boolean open,
        String message,
        String openTime,
        String closeTime,
        String timezone
) {
}
