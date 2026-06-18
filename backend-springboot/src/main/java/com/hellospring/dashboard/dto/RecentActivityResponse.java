package com.hellospring.dashboard.dto;

import java.time.LocalDateTime;

public record RecentActivityResponse(
        String type,
        String title,
        String description,
        LocalDateTime createdAt
) {
}
