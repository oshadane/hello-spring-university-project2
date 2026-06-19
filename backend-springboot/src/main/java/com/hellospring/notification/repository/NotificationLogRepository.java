package com.hellospring.notification.repository;

import com.hellospring.notification.entity.NotificationLog;
import com.hellospring.notification.entity.NotificationStatus;
import com.hellospring.notification.entity.NotificationType;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationLogRepository extends JpaRepository<NotificationLog, UUID> {

    long countByStatus(NotificationStatus status);

    long countByStatusAndCreatedAtBetween(
            NotificationStatus status,
            LocalDateTime start,
            LocalDateTime end);

    Page<NotificationLog> findByRecipientUserId(UUID recipientUserId, Pageable pageable);

    Page<NotificationLog> findByStatus(NotificationStatus status, Pageable pageable);

    Page<NotificationLog> findByNotificationType(NotificationType notificationType, Pageable pageable);

    Page<NotificationLog> findByStatusAndNotificationType(
            NotificationStatus status,
            NotificationType notificationType,
            Pageable pageable);

    Page<NotificationLog> findByAppointmentId(UUID appointmentId, Pageable pageable);

    List<NotificationLog> findByAppointmentIdAndStatusAndNotificationTypeIn(
            UUID appointmentId,
            NotificationStatus status,
            List<NotificationType> notificationTypes);

    List<NotificationLog> findByStatusAndScheduledForLessThanEqual(
            NotificationStatus status,
            LocalDateTime scheduledFor);

    boolean existsByAppointmentIdAndNotificationType(UUID appointmentId, NotificationType notificationType);

    Optional<NotificationLog> findFirstByAppointmentIdAndNotificationType(
            UUID appointmentId,
            NotificationType notificationType);
}
