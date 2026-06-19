package com.hellospring.chatbot.service;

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
import com.hellospring.common.exception.UnauthorizedException;
import com.hellospring.user.entity.Role;
import com.hellospring.user.entity.User;
import com.hellospring.user.repository.UserRepository;
import jakarta.validation.Valid;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.validation.annotation.Validated;

@Service
@RequiredArgsConstructor
@Validated
public class ChatbotService {

    private static final String CONVERSATION_NOT_FOUND_MESSAGE = "Chat conversation not found";
    private static final String AUTHENTICATED_USER_NOT_FOUND_MESSAGE = "Authenticated user not found";

    private final ChatConversationRepository chatConversationRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final ChatbotResponseGenerator chatbotResponseGenerator;
    private final ChatbotMapper chatbotMapper;
    private final UserRepository userRepository;

    @Transactional
    public ChatResponse sendMessage(@Valid ChatRequest request) {
        User currentUser = getOptionalCurrentUser().orElse(null);
        ChatConversation conversation = request.conversationId() == null
                ? createConversation(currentUser, request.guestSessionId())
                : getAccessibleConversation(request.conversationId(), currentUser, request.guestSessionId());

        if (conversation.getStatus() == ChatConversationStatus.CLOSED) {
            throw new BadRequestException("Chat conversation is closed by system. Use a new chat.");
        }

        String userText = request.message().trim();
        ChatMessage userMessage = saveMessage(conversation, ChatMessageSender.USER, userText);
        String reply = chatbotResponseGenerator.generateReply(userText);
        ChatMessage assistantMessage = saveMessage(conversation, ChatMessageSender.ASSISTANT, reply);

        conversation.setUpdatedAt(LocalDateTime.now());
        chatConversationRepository.save(conversation);

        return new ChatResponse(
                conversation.getId(),
                userMessage.getId(),
                assistantMessage.getId(),
                assistantMessage.getMessage(),
                assistantMessage.getCreatedAt());
    }

    @Transactional(readOnly = true)
    public Page<ChatConversationResponse> getMyConversations(Pageable pageable) {
        User customer = getCurrentCustomer();
        return chatConversationRepository.findByCustomerId(customer.getId(), pageable)
                .map(chatbotMapper::toConversationResponse);
    }

    @Transactional(readOnly = true)
    public List<ChatMessageResponse> getMyConversationMessages(UUID conversationId) {
        User customer = getCurrentCustomer();
        ChatConversation conversation = chatConversationRepository.findByIdAndCustomerId(conversationId, customer.getId())
                .orElseThrow(() -> new ResourceNotFoundException(CONVERSATION_NOT_FOUND_MESSAGE));

        return chatMessageRepository.findByConversationIdOrderByCreatedAtAsc(conversation.getId()).stream()
                .map(chatbotMapper::toMessageResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public Page<ChatConversationResponse> getAdminConversations(
            ChatConversationStatus status,
            Pageable pageable) {
        Page<ChatConversation> conversations = status == null
                ? chatConversationRepository.findAll(pageable)
                : chatConversationRepository.findByStatus(status, pageable);
        return conversations.map(chatbotMapper::toConversationResponse);
    }

    @Transactional(readOnly = true)
    public List<ChatMessageResponse> getAdminConversationMessages(UUID conversationId) {
        ChatConversation conversation = chatConversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException(CONVERSATION_NOT_FOUND_MESSAGE));

        return chatMessageRepository.findByConversationIdOrderByCreatedAtAsc(conversation.getId()).stream()
                .map(chatbotMapper::toMessageResponse)
                .toList();
    }

    @Transactional
    public ChatConversationResponse closeAdminConversation(UUID conversationId) {
        ChatConversation conversation = chatConversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException(CONVERSATION_NOT_FOUND_MESSAGE));

        if (conversation.getStatus() == ChatConversationStatus.CLOSED) {
            return chatbotMapper.toConversationResponse(conversation);
        }

        conversation.setStatus(ChatConversationStatus.CLOSED);
        conversation.setUpdatedAt(LocalDateTime.now());
        return chatbotMapper.toConversationResponse(chatConversationRepository.save(conversation));
    }

    @Transactional
    public int closeInactiveConversations(LocalDateTime cutoff) {
        return chatConversationRepository.closeInactiveConversations(
                ChatConversationStatus.ACTIVE,
                ChatConversationStatus.CLOSED,
                cutoff,
                LocalDateTime.now());
    }

    private ChatConversation createConversation(User currentUser, String guestSessionId) {
        ChatConversation conversation = ChatConversation.builder()
                .customer(currentUser)
                .guestSessionId(currentUser == null ? normalizeGuestSessionId(guestSessionId) : null)
                .status(ChatConversationStatus.ACTIVE)
                .build();
        return chatConversationRepository.saveAndFlush(conversation);
    }

    private ChatConversation getAccessibleConversation(
            UUID conversationId,
            User currentUser,
            String guestSessionId) {
        ChatConversation conversation = chatConversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException(CONVERSATION_NOT_FOUND_MESSAGE));

        if (currentUser != null) {
            if (conversation.getCustomer() == null
                    || !Objects.equals(conversation.getCustomer().getId(), currentUser.getId())) {
                throw new AccessDeniedException("Access denied");
            }
            return conversation;
        }

        String normalizedGuestSessionId = normalizeGuestSessionId(guestSessionId);
        if (conversation.getCustomer() != null
                || normalizedGuestSessionId == null
                || !Objects.equals(conversation.getGuestSessionId(), normalizedGuestSessionId)) {
            throw new AccessDeniedException("Access denied");
        }
        return conversation;
    }

    private ChatMessage saveMessage(
            ChatConversation conversation,
            ChatMessageSender sender,
            String message) {
        return chatMessageRepository.saveAndFlush(ChatMessage.builder()
                .conversation(conversation)
                .sender(sender)
                .message(message)
                .build());
    }

    private User getCurrentCustomer() {
        User user = getOptionalCurrentUser()
                .orElseThrow(() -> new UnauthorizedException("Authentication required"));
        if (user.getRole() != Role.CUSTOMER) {
            throw new AccessDeniedException("Access denied");
        }
        return user;
    }

    private Optional<User> getOptionalCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            return Optional.empty();
        }

        if (authentication.getPrincipal() instanceof CustomUserDetails userDetails) {
            return Optional.of(userRepository.findByIdAndIsActiveTrue(userDetails.getUserId())
                    .orElseThrow(() -> new UnauthorizedException(AUTHENTICATED_USER_NOT_FOUND_MESSAGE)));
        }

        String email = authentication.getName();
        if (!StringUtils.hasText(email)) {
            throw new UnauthorizedException(AUTHENTICATED_USER_NOT_FOUND_MESSAGE);
        }
        return Optional.of(userRepository.findByEmailAndIsActiveTrue(email.trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new UnauthorizedException(AUTHENTICATED_USER_NOT_FOUND_MESSAGE)));
    }

    private String normalizeGuestSessionId(String guestSessionId) {
        return StringUtils.hasText(guestSessionId) ? guestSessionId.trim() : null;
    }
}
