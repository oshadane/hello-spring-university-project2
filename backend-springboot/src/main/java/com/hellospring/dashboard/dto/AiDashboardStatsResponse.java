package com.hellospring.dashboard.dto;

public record AiDashboardStatsResponse(
        long totalChatConversations,
        long totalChatMessages,
        long activeChatConversations,
        long closedChatConversations,
        long imageSearchCount,
        long successfulImageSearchCount,
        long failedImageSearchCount
) {
}
