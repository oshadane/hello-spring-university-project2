package com.hellospring.chatbot.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record ChatResponse(
        UUID conversationId,
        UUID userMessageId,
        UUID assistantMessageId,
        String reply,
        LocalDateTime createdAt
) {
}
