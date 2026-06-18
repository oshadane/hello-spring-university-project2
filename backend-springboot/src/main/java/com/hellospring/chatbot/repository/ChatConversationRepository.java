package com.hellospring.chatbot.repository;

import com.hellospring.chatbot.entity.ChatConversation;
import com.hellospring.chatbot.entity.ChatConversationStatus;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChatConversationRepository extends JpaRepository<ChatConversation, UUID> {

    long countByStatus(ChatConversationStatus status);

    Page<ChatConversation> findByCustomerId(UUID customerId, Pageable pageable);

    Optional<ChatConversation> findByIdAndCustomerId(UUID id, UUID customerId);

    Optional<ChatConversation> findByGuestSessionIdAndStatus(
            String guestSessionId,
            ChatConversationStatus status);

    Page<ChatConversation> findByStatus(ChatConversationStatus status, Pageable pageable);
}
