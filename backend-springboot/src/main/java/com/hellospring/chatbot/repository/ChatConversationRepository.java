package com.hellospring.chatbot.repository;

import com.hellospring.chatbot.entity.ChatConversation;
import com.hellospring.chatbot.entity.ChatConversationStatus;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ChatConversationRepository extends JpaRepository<ChatConversation, UUID> {

    long countByStatus(ChatConversationStatus status);

    Page<ChatConversation> findByCustomerId(UUID customerId, Pageable pageable);

    Optional<ChatConversation> findByIdAndCustomerId(UUID id, UUID customerId);

    Optional<ChatConversation> findByGuestSessionIdAndStatus(
            String guestSessionId,
            ChatConversationStatus status);

    Page<ChatConversation> findByStatus(ChatConversationStatus status, Pageable pageable);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            UPDATE ChatConversation conversation
            SET conversation.status = :closedStatus,
                conversation.updatedAt = :closedAt
            WHERE conversation.status = :activeStatus
              AND conversation.updatedAt < :cutoff
            """)
    int closeInactiveConversations(
            @Param("activeStatus") ChatConversationStatus activeStatus,
            @Param("closedStatus") ChatConversationStatus closedStatus,
            @Param("cutoff") LocalDateTime cutoff,
            @Param("closedAt") LocalDateTime closedAt);
}
