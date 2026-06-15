package com.hellospring.chatbot.mapper;

import com.hellospring.chatbot.dto.ChatConversationResponse;
import com.hellospring.chatbot.dto.ChatMessageResponse;
import com.hellospring.chatbot.entity.ChatConversation;
import com.hellospring.chatbot.entity.ChatMessage;
import org.springframework.stereotype.Component;

@Component
public class ChatbotMapper {

    public ChatConversationResponse toConversationResponse(ChatConversation conversation) {
        if (conversation == null) {
            return null;
        }

        return new ChatConversationResponse(
                conversation.getId(),
                conversation.getCustomer() != null ? conversation.getCustomer().getId() : null,
                conversation.getGuestSessionId(),
                conversation.getStatus(),
                conversation.getCreatedAt(),
                conversation.getUpdatedAt());
    }

    public ChatMessageResponse toMessageResponse(ChatMessage message) {
        if (message == null) {
            return null;
        }

        return new ChatMessageResponse(
                message.getId(),
                message.getConversation() != null ? message.getConversation().getId() : null,
                message.getSender(),
                message.getMessage(),
                message.getCreatedAt());
    }
}
