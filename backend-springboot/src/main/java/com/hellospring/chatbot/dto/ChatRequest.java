package com.hellospring.chatbot.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record ChatRequest(
        UUID conversationId,
        @Size(max = 100, message = "Guest session ID must not exceed 100 characters")
        String guestSessionId,
        @NotBlank(message = "Message is required")
        @Size(max = 2000, message = "Message must not exceed 2000 characters")
        String message
) {
}
