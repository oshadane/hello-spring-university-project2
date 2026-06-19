package com.hellospring.chatbot.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hellospring.chatbot.dto.ChatResponse;
import com.hellospring.chatbot.dto.ChatConversationResponse;
import com.hellospring.chatbot.entity.ChatConversationStatus;
import com.hellospring.chatbot.service.ChatbotService;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class ChatbotControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ChatbotService chatbotService;

    private ChatResponse chatResponse;

    @BeforeEach
    void setUp() {
        chatResponse = new ChatResponse(
                UUID.randomUUID(),
                UUID.randomUUID(),
                UUID.randomUUID(),
                "Hello!",
                LocalDateTime.now());
    }

    @Test
    void chatbotMessagesAllowGuests() throws Exception {
        when(chatbotService.sendMessage(any())).thenReturn(chatResponse);

        mockMvc.perform(post("/api/chatbot/messages")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"guestSessionId\":\"guest-001\",\"message\":\"Hello\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.reply").value("Hello!"));
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void chatbotMessagesAllowCustomers() throws Exception {
        when(chatbotService.sendMessage(any())).thenReturn(chatResponse);

        mockMvc.perform(post("/api/chatbot/messages")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"Hello\"}"))
                .andExpect(status().isOk());
    }

    @Test
    void blankChatbotMessageReturnsBadRequest() throws Exception {
        mockMvc.perform(post("/api/chatbot/messages")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"   \"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Validation failed"));

        verify(chatbotService, never()).sendMessage(any());
    }

    @Test
    void oversizedChatbotMessageReturnsBadRequest() throws Exception {
        String oversizedMessage = "a".repeat(2001);

        mockMvc.perform(post("/api/chatbot/messages")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"" + oversizedMessage + "\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Validation failed"));

        verify(chatbotService, never()).sendMessage(any());
    }

    @Test
    void customerHistoryRejectsUnauthenticatedUsers() throws Exception {
        mockMvc.perform(get("/api/chatbot/conversations/my"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void customerHistoryAllowsCustomers() throws Exception {
        when(chatbotService.getMyConversations(any(Pageable.class))).thenReturn(Page.empty());

        mockMvc.perform(get("/api/chatbot/conversations/my"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @WithMockUser(roles = "STOCK_MANAGER")
    void customerHistoryRejectsStockManagers() throws Exception {
        mockMvc.perform(get("/api/chatbot/conversations/my"))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminLogsRejectUnauthenticatedUsers() throws Exception {
        mockMvc.perform(get("/api/admin/chatbot/conversations"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void adminLogsRejectCustomers() throws Exception {
        mockMvc.perform(get("/api/admin/chatbot/conversations"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "STOCK_MANAGER")
    void adminLogsRejectStockManagers() throws Exception {
        mockMvc.perform(get("/api/admin/chatbot/conversations"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void adminLogsAllowOwners() throws Exception {
        when(chatbotService.getAdminConversations(any(), any(Pageable.class))).thenReturn(Page.empty());

        mockMvc.perform(get("/api/admin/chatbot/conversations"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void adminMessagesAllowOwners() throws Exception {
        UUID conversationId = UUID.randomUUID();
        when(chatbotService.getAdminConversationMessages(conversationId)).thenReturn(List.of());

        mockMvc.perform(get("/api/admin/chatbot/conversations/{conversationId}/messages", conversationId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void adminCloseRejectsCustomers() throws Exception {
        mockMvc.perform(post("/api/admin/chatbot/conversations/{conversationId}/close", UUID.randomUUID()))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void adminCloseAllowsOwners() throws Exception {
        UUID conversationId = UUID.randomUUID();
        when(chatbotService.closeAdminConversation(conversationId))
                .thenReturn(new ChatConversationResponse(
                        conversationId,
                        null,
                        "guest-001",
                        ChatConversationStatus.CLOSED,
                        LocalDateTime.now().minusHours(2),
                        LocalDateTime.now()));

        mockMvc.perform(post("/api/admin/chatbot/conversations/{conversationId}/close", conversationId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("CLOSED"));
    }
}
