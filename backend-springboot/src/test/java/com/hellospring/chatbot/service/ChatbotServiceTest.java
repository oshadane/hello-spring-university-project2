package com.hellospring.chatbot.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hellospring.auth.security.CustomUserDetails;
import com.hellospring.chatbot.dto.ChatConversationResponse;
import com.hellospring.chatbot.dto.ChatMessageResponse;
import com.hellospring.chatbot.dto.ChatRequest;
import com.hellospring.chatbot.dto.ChatResponse;
import com.hellospring.chatbot.entity.ChatConversation;
import com.hellospring.chatbot.entity.ChatConversationStatus;
import com.hellospring.chatbot.entity.ChatMessage;
import com.hellospring.chatbot.entity.ChatMessageSender;
import com.hellospring.chatbot.mapper.ChatbotMapper;
import com.hellospring.chatbot.repository.ChatConversationRepository;
import com.hellospring.chatbot.repository.ChatMessageRepository;
import com.hellospring.common.exception.BadRequestException;
import com.hellospring.common.exception.ResourceNotFoundException;
import com.hellospring.user.entity.Role;
import com.hellospring.user.entity.User;
import com.hellospring.user.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

@ExtendWith(MockitoExtension.class)
class ChatbotServiceTest {

    @Mock
    private ChatConversationRepository chatConversationRepository;

    @Mock
    private ChatMessageRepository chatMessageRepository;

    @Mock
    private ChatbotResponseGenerator chatbotResponseGenerator;

    @Mock
    private UserRepository userRepository;

    private ChatbotService chatbotService;

    @BeforeEach
    void setUp() {
        chatbotService = new ChatbotService(
                chatConversationRepository,
                chatMessageRepository,
                chatbotResponseGenerator,
                new ChatbotMapper(),
                userRepository);

        lenient().when(chatConversationRepository.saveAndFlush(any(ChatConversation.class)))
                .thenAnswer(invocation -> populateConversation(invocation.getArgument(0)));
        lenient().when(chatMessageRepository.saveAndFlush(any(ChatMessage.class)))
                .thenAnswer(invocation -> populateMessage(invocation.getArgument(0)));
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void guestMessageCreatesConversationAndStoresUserAndAssistantMessages() {
        when(chatbotResponseGenerator.generateReply("Do you have dresses?"))
                .thenReturn("Exact product details are not available right now.");

        ChatResponse response = chatbotService.sendMessage(
                new ChatRequest(null, " guest-001 ", " Do you have dresses? "));

        ArgumentCaptor<ChatConversation> conversationCaptor = ArgumentCaptor.forClass(ChatConversation.class);
        verify(chatConversationRepository).saveAndFlush(conversationCaptor.capture());
        assertThat(conversationCaptor.getValue().getCustomer()).isNull();
        assertThat(conversationCaptor.getValue().getGuestSessionId()).isEqualTo("guest-001");
        assertThat(conversationCaptor.getValue().getStatus()).isEqualTo(ChatConversationStatus.ACTIVE);

        ArgumentCaptor<ChatMessage> messageCaptor = ArgumentCaptor.forClass(ChatMessage.class);
        verify(chatMessageRepository, org.mockito.Mockito.times(2)).saveAndFlush(messageCaptor.capture());
        assertThat(messageCaptor.getAllValues())
                .extracting(ChatMessage::getSender)
                .containsExactly(ChatMessageSender.USER, ChatMessageSender.ASSISTANT);
        assertThat(messageCaptor.getAllValues())
                .extracting(ChatMessage::getMessage)
                .containsExactly(
                        "Do you have dresses?",
                        "Exact product details are not available right now.");
        assertThat(response.conversationId()).isNotNull();
        assertThat(response.userMessageId()).isNotNull();
        assertThat(response.assistantMessageId()).isNotNull();
    }

    @Test
    void guestCanContinueConversationOnlyWithMatchingSessionId() {
        UUID conversationId = UUID.randomUUID();
        ChatConversation conversation = conversation(conversationId, null, "guest-001");
        when(chatConversationRepository.findById(conversationId)).thenReturn(Optional.of(conversation));
        when(chatbotResponseGenerator.generateReply("Hello")).thenReturn("Hello!");

        ChatResponse response = chatbotService.sendMessage(
                new ChatRequest(conversationId, "guest-001", "Hello"));

        assertThat(response.conversationId()).isEqualTo(conversationId);
        verify(chatConversationRepository, never()).saveAndFlush(any(ChatConversation.class));
    }

    @Test
    void guestCannotContinueConversationWithDifferentSessionId() {
        UUID conversationId = UUID.randomUUID();
        when(chatConversationRepository.findById(conversationId))
                .thenReturn(Optional.of(conversation(conversationId, null, "guest-001")));

        assertThatThrownBy(() -> chatbotService.sendMessage(
                new ChatRequest(conversationId, "guest-other", "Hello")))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessage("Access denied");

        verify(chatMessageRepository, never()).saveAndFlush(any(ChatMessage.class));
    }

    @Test
    void authenticatedMessageAssociatesConversationWithCurrentUser() {
        User customer = authenticate(Role.CUSTOMER);
        when(chatbotResponseGenerator.generateReply("Hello")).thenReturn("Hello!");

        chatbotService.sendMessage(new ChatRequest(null, "ignored-guest-id", "Hello"));

        ArgumentCaptor<ChatConversation> conversationCaptor = ArgumentCaptor.forClass(ChatConversation.class);
        verify(chatConversationRepository).saveAndFlush(conversationCaptor.capture());
        assertThat(conversationCaptor.getValue().getCustomer()).isSameAs(customer);
        assertThat(conversationCaptor.getValue().getGuestSessionId()).isNull();
    }

    @Test
    void authenticatedCustomerCannotContinueAnotherCustomersConversation() {
        User currentCustomer = authenticate(Role.CUSTOMER);
        User otherCustomer = User.builder().id(UUID.randomUUID()).role(Role.CUSTOMER).build();
        UUID conversationId = UUID.randomUUID();
        when(chatConversationRepository.findById(conversationId))
                .thenReturn(Optional.of(conversation(conversationId, otherCustomer, null)));

        assertThatThrownBy(() -> chatbotService.sendMessage(
                new ChatRequest(conversationId, null, "Hello")))
                .isInstanceOf(AccessDeniedException.class);

        assertThat(currentCustomer.getId()).isNotEqualTo(otherCustomer.getId());
        verify(chatMessageRepository, never()).saveAndFlush(any(ChatMessage.class));
    }

    @Test
    void customerHistoryUsesOnlyCurrentCustomerId() {
        User customer = authenticate(Role.CUSTOMER);
        PageRequest pageable = PageRequest.of(0, 10);
        ChatConversation conversation = conversation(UUID.randomUUID(), customer, null);
        when(chatConversationRepository.findByCustomerId(customer.getId(), pageable))
                .thenReturn(new PageImpl<>(List.of(conversation), pageable, 1));

        ChatConversationResponse response = chatbotService.getMyConversations(pageable).getContent().get(0);

        assertThat(response.customerId()).isEqualTo(customer.getId());
        verify(chatConversationRepository).findByCustomerId(customer.getId(), pageable);
    }

    @Test
    void customerMessagesRequireOwnedConversationAndReturnOrderedMessages() {
        User customer = authenticate(Role.CUSTOMER);
        UUID conversationId = UUID.randomUUID();
        ChatConversation conversation = conversation(conversationId, customer, null);
        ChatMessage first = message(conversation, ChatMessageSender.USER, "First");
        ChatMessage second = message(conversation, ChatMessageSender.ASSISTANT, "Second");
        when(chatConversationRepository.findByIdAndCustomerId(conversationId, customer.getId()))
                .thenReturn(Optional.of(conversation));
        when(chatMessageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId))
                .thenReturn(List.of(first, second));

        List<ChatMessageResponse> responses = chatbotService.getMyConversationMessages(conversationId);

        assertThat(responses).extracting(ChatMessageResponse::message).containsExactly("First", "Second");
    }

    @Test
    void customerMessagesHideOtherCustomersConversationAsNotFound() {
        User customer = authenticate(Role.CUSTOMER);
        UUID conversationId = UUID.randomUUID();
        when(chatConversationRepository.findByIdAndCustomerId(conversationId, customer.getId()))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> chatbotService.getMyConversationMessages(conversationId))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Chat conversation not found");
    }

    @Test
    void adminConversationListSupportsStatusFilter() {
        PageRequest pageable = PageRequest.of(0, 10);
        ChatConversation conversation = conversation(UUID.randomUUID(), null, "guest-001");
        when(chatConversationRepository.findByStatus(ChatConversationStatus.ACTIVE, pageable))
                .thenReturn(new PageImpl<>(List.of(conversation), pageable, 1));

        ChatConversationResponse response = chatbotService
                .getAdminConversations(ChatConversationStatus.ACTIVE, pageable)
                .getContent()
                .get(0);

        assertThat(response.status()).isEqualTo(ChatConversationStatus.ACTIVE);
        verify(chatConversationRepository).findByStatus(ChatConversationStatus.ACTIVE, pageable);
    }

    @Test
    void closedConversationRejectsNewMessages() {
        UUID conversationId = UUID.randomUUID();
        ChatConversation conversation = conversation(conversationId, null, "guest-001");
        conversation.setStatus(ChatConversationStatus.CLOSED);
        when(chatConversationRepository.findById(conversationId)).thenReturn(Optional.of(conversation));

        assertThatThrownBy(() -> chatbotService.sendMessage(
                new ChatRequest(conversationId, "guest-001", "Hello")))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Chat conversation is closed by system. Use a new chat.");
    }

    @Test
    void adminCanCloseActiveConversation() {
        UUID conversationId = UUID.randomUUID();
        ChatConversation conversation = conversation(conversationId, null, "guest-001");
        when(chatConversationRepository.findById(conversationId)).thenReturn(Optional.of(conversation));
        when(chatConversationRepository.save(conversation)).thenAnswer(invocation -> invocation.getArgument(0));

        ChatConversationResponse response = chatbotService.closeAdminConversation(conversationId);

        assertThat(response.status()).isEqualTo(ChatConversationStatus.CLOSED);
        assertThat(conversation.getStatus()).isEqualTo(ChatConversationStatus.CLOSED);
        verify(chatConversationRepository).save(conversation);
    }

    @Test
    void adminCloseIsIdempotentForAlreadyClosedConversation() {
        UUID conversationId = UUID.randomUUID();
        ChatConversation conversation = conversation(conversationId, null, "guest-001");
        conversation.setStatus(ChatConversationStatus.CLOSED);
        when(chatConversationRepository.findById(conversationId)).thenReturn(Optional.of(conversation));

        ChatConversationResponse response = chatbotService.closeAdminConversation(conversationId);

        assertThat(response.status()).isEqualTo(ChatConversationStatus.CLOSED);
        verify(chatConversationRepository, never()).save(any(ChatConversation.class));
    }

    @Test
    void autoCloseDelegatesInactiveCutoffToRepository() {
        LocalDateTime cutoff = LocalDateTime.now().minusHours(24);
        when(chatConversationRepository.closeInactiveConversations(
                any(ChatConversationStatus.class),
                any(ChatConversationStatus.class),
                any(LocalDateTime.class),
                any(LocalDateTime.class)))
                .thenReturn(3);

        int closedCount = chatbotService.closeInactiveConversations(cutoff);

        assertThat(closedCount).isEqualTo(3);
        verify(chatConversationRepository).closeInactiveConversations(
                org.mockito.ArgumentMatchers.eq(ChatConversationStatus.ACTIVE),
                org.mockito.ArgumentMatchers.eq(ChatConversationStatus.CLOSED),
                org.mockito.ArgumentMatchers.eq(cutoff),
                any(LocalDateTime.class));
    }

    private User authenticate(Role role) {
        User user = User.builder()
                .id(UUID.randomUUID())
                .email(role.name().toLowerCase() + "@example.com")
                .passwordHash("hash")
                .role(role)
                .isActive(true)
                .build();
        CustomUserDetails userDetails = new CustomUserDetails(user);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities()));
        when(userRepository.findByIdAndIsActiveTrue(user.getId())).thenReturn(Optional.of(user));
        return user;
    }

    private ChatConversation conversation(UUID id, User customer, String guestSessionId) {
        return ChatConversation.builder()
                .id(id)
                .customer(customer)
                .guestSessionId(guestSessionId)
                .status(ChatConversationStatus.ACTIVE)
                .createdAt(LocalDateTime.now().minusMinutes(1))
                .updatedAt(LocalDateTime.now())
                .build();
    }

    private ChatMessage message(ChatConversation conversation, ChatMessageSender sender, String text) {
        return ChatMessage.builder()
                .id(UUID.randomUUID())
                .conversation(conversation)
                .sender(sender)
                .message(text)
                .createdAt(LocalDateTime.now())
                .build();
    }

    private ChatConversation populateConversation(ChatConversation conversation) {
        if (conversation.getId() == null) {
            conversation.setId(UUID.randomUUID());
        }
        if (conversation.getCreatedAt() == null) {
            conversation.setCreatedAt(LocalDateTime.now());
        }
        if (conversation.getUpdatedAt() == null) {
            conversation.setUpdatedAt(LocalDateTime.now());
        }
        return conversation;
    }

    private ChatMessage populateMessage(ChatMessage message) {
        if (message.getId() == null) {
            message.setId(UUID.randomUUID());
        }
        if (message.getCreatedAt() == null) {
            message.setCreatedAt(LocalDateTime.now());
        }
        return message;
    }
}
