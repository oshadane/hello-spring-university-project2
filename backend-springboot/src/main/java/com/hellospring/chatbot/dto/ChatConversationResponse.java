package com.hellospring.chatbot.dto;

import com.hellospring.chatbot.entity.ChatConversationStatus;
import java.time.LocalDateTime;
import java.util.UUID;

public record ChatConversationResponse(
        UUID id,
        UUID customerId,
        String guestSessionId,
        ChatConversationStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
