package com.hellospring.notification.dto;

import com.hellospring.notification.entity.NotificationStatus;
import com.hellospring.notification.entity.NotificationType;
import java.time.LocalDateTime;
import java.util.UUID;

public record NotificationLogResponse(
        UUID id,
        UUID recipientUserId,
        UUID appointmentId,
        String recipientEmail,
        NotificationType notificationType,
        String subject,
        NotificationStatus status,
        LocalDateTime scheduledFor,
        LocalDateTime sentAt,
        String errorMessage,
        LocalDateTime createdAt
) {
}
