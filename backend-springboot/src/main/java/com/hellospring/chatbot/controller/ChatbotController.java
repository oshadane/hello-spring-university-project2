package com.hellospring.chatbot.controller;

import com.hellospring.chatbot.dto.ChatConversationResponse;
import com.hellospring.chatbot.dto.ChatMessageResponse;
import com.hellospring.chatbot.dto.ChatRequest;
import com.hellospring.chatbot.dto.ChatResponse;
import com.hellospring.chatbot.service.ChatbotService;
import com.hellospring.common.response.ApiResponse;
import jakarta.validation.Valid;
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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chatbot")
@RequiredArgsConstructor
public class ChatbotController {

    private final ChatbotService chatbotService;

    @PostMapping("/messages")
    public ResponseEntity<ApiResponse<ChatResponse>> sendMessage(@Valid @RequestBody ChatRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                "Chatbot reply generated successfully",
                chatbotService.sendMessage(request)));
    }

    @GetMapping("/conversations/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<Page<ChatConversationResponse>>> getMyConversations(Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(
                "Chat conversations retrieved successfully",
                chatbotService.getMyConversations(pageable)));
    }

    @GetMapping("/conversations/{conversationId}/messages")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<List<ChatMessageResponse>>> getMyConversationMessages(
            @PathVariable UUID conversationId) {
        return ResponseEntity.ok(ApiResponse.success(
                "Chat messages retrieved successfully",
                chatbotService.getMyConversationMessages(conversationId)));
    }
}
