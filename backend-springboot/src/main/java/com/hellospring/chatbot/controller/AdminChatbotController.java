package com.hellospring.chatbot.controller;

import com.hellospring.chatbot.dto.ChatConversationResponse;
import com.hellospring.chatbot.dto.ChatMessageResponse;
import com.hellospring.chatbot.entity.ChatConversationStatus;
import com.hellospring.chatbot.service.ChatbotService;
import com.hellospring.common.response.ApiResponse;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/chatbot")
@RequiredArgsConstructor
@PreAuthorize("hasRole('OWNER')")
public class AdminChatbotController {

    private final ChatbotService chatbotService;

    @GetMapping("/conversations")
    public ResponseEntity<ApiResponse<Page<ChatConversationResponse>>> getConversations(
            @RequestParam(required = false) ChatConversationStatus status,
            Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(
                "Chat conversations retrieved successfully",
                chatbotService.getAdminConversations(status, pageable)));
    }

    @GetMapping("/conversations/{conversationId}/messages")
    public ResponseEntity<ApiResponse<List<ChatMessageResponse>>> getConversationMessages(
            @PathVariable UUID conversationId) {
        return ResponseEntity.ok(ApiResponse.success(
                "Chat messages retrieved successfully",
                chatbotService.getAdminConversationMessages(conversationId)));
    }

    @PostMapping("/conversations/{conversationId}/close")
    public ResponseEntity<ApiResponse<ChatConversationResponse>> closeConversation(
            @PathVariable UUID conversationId) {
        return ResponseEntity.ok(ApiResponse.success(
                "Chat conversation closed successfully",
                chatbotService.closeAdminConversation(conversationId)));
    }
}
