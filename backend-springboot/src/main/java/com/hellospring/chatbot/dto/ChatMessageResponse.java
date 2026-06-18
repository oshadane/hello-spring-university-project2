package com.hellospring.chatbot.dto;

import com.hellospring.chatbot.entity.ChatMessageSender;
import java.time.LocalDateTime;
import java.util.UUID;

public record ChatMessageResponse(
        UUID id,
        UUID conversationId,
        ChatMessageSender sender,
        String message,
        LocalDateTime createdAt
) {
}
