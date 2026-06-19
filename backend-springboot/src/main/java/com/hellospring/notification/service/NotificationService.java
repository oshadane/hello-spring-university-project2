package com.hellospring.notification.service;

import com.hellospring.appointment.entity.Appointment;
import com.hellospring.appointment.entity.AppointmentFavoriteSnapshot;
import com.hellospring.appointment.repository.AppointmentFavoriteSnapshotRepository;
import com.hellospring.appointment.repository.AppointmentRepository;
import com.hellospring.common.exception.BadRequestException;
import com.hellospring.common.exception.ResourceNotFoundException;
import com.hellospring.notification.dto.NotificationLogResponse;
import com.hellospring.notification.entity.NotificationLog;
import com.hellospring.notification.entity.NotificationStatus;
import com.hellospring.notification.entity.NotificationType;
import com.hellospring.notification.mapper.NotificationMapper;
import com.hellospring.notification.repository.NotificationLogRepository;
import com.hellospring.product.entity.ProductVariant;
import com.hellospring.user.entity.User;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

@Service
@RequiredArgsConstructor
@Validated
public class NotificationService {

    private static final String APPOINTMENT_NOT_FOUND_MESSAGE = "Appointment not found";
    private static final String CONFIRMATION_SUBJECT = "Appointment Confirmation - Hello Spring";
    private static final String REMINDER_SUBJECT = "Appointment Reminder - Hello Spring";
    private static final String STOCK_REMINDER_SUBJECT = "Saved Favorite Stock Update - Hello Spring";
    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("MMMM d, yyyy");
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("h:mm a");

    private final NotificationLogRepository notificationLogRepository;
    private final NotificationMapper notificationMapper;
    private final EmailService emailService;
    private final AppointmentRepository appointmentRepository;
    private final AppointmentFavoriteSnapshotRepository appointmentFavoriteSnapshotRepository;

    @Transactional
    public NotificationLogResponse sendAppointmentConfirmation(@NotNull UUID appointmentId) {
        Appointment appointment = getAppointment(appointmentId);
        NotificationLog notificationLog = createLog(
                appointment,
                NotificationType.APPOINTMENT_CONFIRMATION,
                CONFIRMATION_SUBJECT,
                buildAppointmentConfirmationBody(appointment),
                null);
        notificationLogRepository.saveAndFlush(notificationLog);
        sendAndUpdate(notificationLog);
        return notificationMapper.toResponse(notificationLogRepository.saveAndFlush(notificationLog));
    }

    @Transactional(noRollbackFor = BadRequestException.class)
    public NotificationLogResponse scheduleAppointmentReminder(@NotNull UUID appointmentId) {
        return scheduleAppointmentNotification(
                appointmentId,
                NotificationType.APPOINTMENT_REMINDER,
                REMINDER_SUBJECT);
    }

    @Transactional(noRollbackFor = BadRequestException.class)
    public NotificationLogResponse scheduleStockStatusReminder(@NotNull UUID appointmentId) {
        return scheduleAppointmentNotification(
                appointmentId,
                NotificationType.STOCK_STATUS_REMINDER,
                STOCK_REMINDER_SUBJECT);
    }

    @Transactional
    public void processDueNotifications() {
        List<NotificationLog> dueNotifications =
                notificationLogRepository.findByStatusAndScheduledForLessThanEqual(
                        NotificationStatus.PENDING,
                        LocalDateTime.now());

        for (NotificationLog notificationLog : dueNotifications) {
            try {
                refreshBody(notificationLog);
                sendAndUpdate(notificationLog);
            } catch (Exception exception) {
                markFailed(notificationLog, exception);
            }
            notificationLogRepository.save(notificationLog);
        }
    }

    @Transactional
    public void skipPendingAppointmentReminders(@NotNull UUID appointmentId) {
        List<NotificationLog> pendingReminders =
                notificationLogRepository.findByAppointmentIdAndStatusAndNotificationTypeIn(
                        appointmentId,
                        NotificationStatus.PENDING,
                        List.of(
                                NotificationType.APPOINTMENT_REMINDER,
                                NotificationType.STOCK_STATUS_REMINDER));

        for (NotificationLog notificationLog : pendingReminders) {
            notificationLog.setStatus(NotificationStatus.SKIPPED);
            notificationLog.setErrorMessage(null);
            notificationLogRepository.save(notificationLog);
        }
    }

    @Transactional(readOnly = true)
    public Page<NotificationLogResponse> getNotificationLogs(
            NotificationStatus status,
            NotificationType type,
            Pageable pageable) {
        Page<NotificationLog> logs;
        if (status != null && type != null) {
            logs = notificationLogRepository.findByStatusAndNotificationType(status, type, pageable);
        } else if (status != null) {
            logs = notificationLogRepository.findByStatus(status, pageable);
        } else if (type != null) {
            logs = notificationLogRepository.findByNotificationType(type, pageable);
        } else {
            logs = notificationLogRepository.findAll(pageable);
        }
        return logs.map(notificationMapper::toResponse);
    }

    private NotificationLogResponse scheduleAppointmentNotification(
            UUID appointmentId,
            NotificationType notificationType,
            String subject) {
        Appointment appointment = getAppointment(appointmentId);
        return notificationLogRepository.findFirstByAppointmentIdAndNotificationType(appointmentId, notificationType)
                .map(notificationMapper::toResponse)
                .orElseGet(() -> createScheduledNotification(appointment, notificationType, subject));
    }

    private NotificationLogResponse createScheduledNotification(
            Appointment appointment,
            NotificationType notificationType,
            String subject) {
        LocalDateTime scheduledFor = reminderTime(appointment);
        if (!scheduledFor.isAfter(LocalDateTime.now())) {
            throw new BadRequestException("Appointment reminder time is already in the past");
        }

        String body = notificationType == NotificationType.APPOINTMENT_REMINDER
                ? buildAppointmentReminderBody(appointment)
                : buildStockStatusBody(appointment);
        NotificationLog notificationLog = createLog(
                appointment,
                notificationType,
                subject,
                body,
                scheduledFor);
        return notificationMapper.toResponse(notificationLogRepository.saveAndFlush(notificationLog));
    }

    private NotificationLog createLog(
            Appointment appointment,
            NotificationType notificationType,
            String subject,
            String body,
            LocalDateTime scheduledFor) {
        User customer = appointment.getCustomer();
        return NotificationLog.builder()
                .recipientUser(customer)
                .appointment(appointment)
                .recipientEmail(customer.getEmail())
                .notificationType(notificationType)
                .subject(subject)
                .body(body)
                .status(NotificationStatus.PENDING)
                .scheduledFor(scheduledFor)
                .build();
    }

    private void sendAndUpdate(NotificationLog notificationLog) {
        try {
            emailService.sendEmail(
                    notificationLog.getRecipientEmail(),
                    notificationLog.getSubject(),
                    notificationLog.getBody());
            notificationLog.setStatus(NotificationStatus.SENT);
            notificationLog.setSentAt(LocalDateTime.now());
            notificationLog.setErrorMessage(null);
        } catch (Exception exception) {
            markFailed(notificationLog, exception);
        }
    }

    private void markFailed(NotificationLog notificationLog, Exception exception) {
        notificationLog.setStatus(NotificationStatus.FAILED);
        notificationLog.setErrorMessage(errorMessage(exception));
    }

    private void refreshBody(NotificationLog notificationLog) {
        Appointment appointment = notificationLog.getAppointment();
        if (notificationLog.getNotificationType() == NotificationType.APPOINTMENT_REMINDER) {
            notificationLog.setBody(buildAppointmentReminderBody(appointment));
        } else if (notificationLog.getNotificationType() == NotificationType.STOCK_STATUS_REMINDER) {
            notificationLog.setBody(buildStockStatusBody(appointment));
        }
    }

    private String buildAppointmentConfirmationBody(Appointment appointment) {
        return """
                Hello %s,

                Your Hello Spring appointment is confirmed for %s from %s to %s.

                We look forward to seeing you.
                """.formatted(
                customerName(appointment),
                appointment.getAppointmentDate().format(DATE_FORMAT),
                appointment.getStartTime().format(TIME_FORMAT),
                appointment.getEndTime().format(TIME_FORMAT));
    }

    private String buildAppointmentReminderBody(Appointment appointment) {
        return """
                Hello %s,

                This is a reminder that your Hello Spring appointment is on %s from %s to %s.

                We look forward to seeing you soon.
                """.formatted(
                customerName(appointment),
                appointment.getAppointmentDate().format(DATE_FORMAT),
                appointment.getStartTime().format(TIME_FORMAT),
                appointment.getEndTime().format(TIME_FORMAT));
    }

    private String buildStockStatusBody(Appointment appointment) {
        List<String> changes = appointmentFavoriteSnapshotRepository.findByAppointmentId(appointment.getId()).stream()
                .map(this::stockChangeMessage)
                .filter(message -> message != null)
                .toList();

        String stockSummary = changes.isEmpty()
                ? "There are no major stock changes in your saved favorite items."
                : String.join(System.lineSeparator(), changes);

        return """
                Hello %s,

                Here is a stock update for the saved favorites linked to your upcoming appointment:

                %s
                """.formatted(customerName(appointment), stockSummary);
    }

    private String stockChangeMessage(AppointmentFavoriteSnapshot snapshot) {
        ProductVariant variant = snapshot.getVariant();
        int currentQuantity = variant.getAvailableQuantity() == null ? 0 : variant.getAvailableQuantity();
        boolean wasInStock = Boolean.TRUE.equals(snapshot.getInStockAtBooking());
        boolean isInStock = currentQuantity > 0;
        String itemName = variant.getProduct() == null ? variant.getSku() : variant.getProduct().getName();

        if (wasInStock && !isInStock) {
            return "- %s (%s) is now out of stock. Quantity at booking: %d, now: %d."
                    .formatted(itemName, variant.getSku(), snapshot.getQuantityAtBooking(), currentQuantity);
        }
        if (!wasInStock && isInStock) {
            return "- %s (%s) is now back in stock. Quantity at booking: %d, now: %d."
                    .formatted(itemName, variant.getSku(), snapshot.getQuantityAtBooking(), currentQuantity);
        }
        return null;
    }

    private LocalDateTime reminderTime(Appointment appointment) {
        return LocalDateTime.of(appointment.getAppointmentDate(), appointment.getStartTime()).minusHours(1);
    }

    private Appointment getAppointment(UUID appointmentId) {
        return appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException(APPOINTMENT_NOT_FOUND_MESSAGE));
    }

    private String customerName(Appointment appointment) {
        String fullName = appointment.getCustomer().getFullName();
        return fullName == null || fullName.isBlank() ? "Customer" : fullName;
    }

    private String errorMessage(Exception exception) {
        return exception.getMessage() == null || exception.getMessage().isBlank()
                ? exception.getClass().getSimpleName()
                : exception.getMessage();
    }
}
