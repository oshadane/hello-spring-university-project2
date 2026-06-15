package com.hellospring.notification.mapper;

import com.hellospring.notification.dto.NotificationLogResponse;
import com.hellospring.notification.entity.NotificationLog;
import org.springframework.stereotype.Component;

@Component
public class NotificationMapper {

    public NotificationLogResponse toResponse(NotificationLog notificationLog) {
        return new NotificationLogResponse(
                notificationLog.getId(),
                notificationLog.getRecipientUser() == null ? null : notificationLog.getRecipientUser().getId(),
                notificationLog.getAppointment() == null ? null : notificationLog.getAppointment().getId(),
                notificationLog.getRecipientEmail(),
                notificationLog.getNotificationType(),
                notificationLog.getSubject(),
                notificationLog.getStatus(),
                notificationLog.getScheduledFor(),
                notificationLog.getSentAt(),
                notificationLog.getErrorMessage(),
                notificationLog.getCreatedAt());
    }
}
