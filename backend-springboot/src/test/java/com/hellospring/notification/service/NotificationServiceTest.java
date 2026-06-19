package com.hellospring.notification.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hellospring.appointment.entity.Appointment;
import com.hellospring.appointment.entity.AppointmentFavoriteSnapshot;
import com.hellospring.appointment.entity.AppointmentStatus;
import com.hellospring.appointment.repository.AppointmentFavoriteSnapshotRepository;
import com.hellospring.appointment.repository.AppointmentRepository;
import com.hellospring.notification.dto.NotificationLogResponse;
import com.hellospring.notification.entity.NotificationLog;
import com.hellospring.notification.entity.NotificationStatus;
import com.hellospring.notification.entity.NotificationType;
import com.hellospring.notification.mapper.NotificationMapper;
import com.hellospring.notification.repository.NotificationLogRepository;
import com.hellospring.product.entity.Product;
import com.hellospring.product.entity.ProductVariant;
import com.hellospring.user.entity.Role;
import com.hellospring.user.entity.User;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock
    private NotificationLogRepository notificationLogRepository;

    @Mock
    private EmailService emailService;

    @Mock
    private AppointmentRepository appointmentRepository;

    @Mock
    private AppointmentFavoriteSnapshotRepository appointmentFavoriteSnapshotRepository;

    private NotificationService notificationService;

    @BeforeEach
    void setUp() {
        notificationService = new NotificationService(
                notificationLogRepository,
                new NotificationMapper(),
                emailService,
                appointmentRepository,
                appointmentFavoriteSnapshotRepository);

        lenient().when(notificationLogRepository.saveAndFlush(any(NotificationLog.class)))
                .thenAnswer(invocation -> {
                    NotificationLog notificationLog = invocation.getArgument(0);
                    if (notificationLog.getId() == null) {
                        notificationLog.setId(UUID.randomUUID());
                    }
                    if (notificationLog.getCreatedAt() == null) {
                        notificationLog.setCreatedAt(LocalDateTime.now());
                    }
                    return notificationLog;
                });
    }

    @Test
    void appointmentConfirmationIsMarkedSentAfterEmailSucceeds() {
        Appointment appointment = appointment();
        when(appointmentRepository.findById(appointment.getId())).thenReturn(Optional.of(appointment));

        NotificationLogResponse response =
                notificationService.sendAppointmentConfirmation(appointment.getId());

        assertThat(response.status()).isEqualTo(NotificationStatus.SENT);
        assertThat(response.sentAt()).isNotNull();
        verify(emailService).sendEmail(
                appointment.getCustomer().getEmail(),
                "Appointment Confirmation - Hello Spring",
                """
                Hello Taylor Customer,

                Your Hello Spring appointment is confirmed for %s from 10:00 AM to 10:30 AM.

                We look forward to seeing you.
                """.formatted(appointment.getAppointmentDate().format(
                        java.time.format.DateTimeFormatter.ofPattern("MMMM d, yyyy"))));
    }

    @Test
    void appointmentConfirmationRecordsEmailFailure() {
        Appointment appointment = appointment();
        when(appointmentRepository.findById(appointment.getId())).thenReturn(Optional.of(appointment));
        doThrow(new IllegalStateException("SMTP unavailable"))
                .when(emailService)
                .sendEmail(any(), any(), any());

        NotificationLogResponse response =
                notificationService.sendAppointmentConfirmation(appointment.getId());

        assertThat(response.status()).isEqualTo(NotificationStatus.FAILED);
        assertThat(response.errorMessage()).isEqualTo("SMTP unavailable");
        assertThat(response.sentAt()).isNull();
    }

    @Test
    void appointmentReminderIsScheduledOneHourBeforeStart() {
        Appointment appointment = appointment();
        when(appointmentRepository.findById(appointment.getId())).thenReturn(Optional.of(appointment));
        when(notificationLogRepository.findFirstByAppointmentIdAndNotificationType(
                appointment.getId(), NotificationType.APPOINTMENT_REMINDER))
                .thenReturn(Optional.empty());

        NotificationLogResponse response =
                notificationService.scheduleAppointmentReminder(appointment.getId());

        assertThat(response.status()).isEqualTo(NotificationStatus.PENDING);
        assertThat(response.scheduledFor())
                .isEqualTo(LocalDateTime.of(appointment.getAppointmentDate(), appointment.getStartTime()).minusHours(1));
        verify(emailService, never()).sendEmail(any(), any(), any());
    }

    @Test
    void duplicateAppointmentReminderReturnsExistingLog() {
        Appointment appointment = appointment();
        NotificationLog existing = notificationLog(
                appointment,
                NotificationType.APPOINTMENT_REMINDER,
                NotificationStatus.PENDING);
        when(appointmentRepository.findById(appointment.getId())).thenReturn(Optional.of(appointment));
        when(notificationLogRepository.findFirstByAppointmentIdAndNotificationType(
                appointment.getId(), NotificationType.APPOINTMENT_REMINDER))
                .thenReturn(Optional.of(existing));

        NotificationLogResponse response =
                notificationService.scheduleAppointmentReminder(appointment.getId());

        assertThat(response.id()).isEqualTo(existing.getId());
        verify(notificationLogRepository, never()).saveAndFlush(existing);
    }

    @Test
    void processDueStockReminderReportsStockTransitionAndContinuesToSent() {
        Appointment appointment = appointment();
        NotificationLog due = notificationLog(
                appointment,
                NotificationType.STOCK_STATUS_REMINDER,
                NotificationStatus.PENDING);
        ProductVariant variant = ProductVariant.builder()
                .id(UUID.randomUUID())
                .product(Product.builder().id(UUID.randomUUID()).name("Spring Dress").build())
                .sku("HS-DRESS-M")
                .availableQuantity(0)
                .build();
        AppointmentFavoriteSnapshot snapshot = AppointmentFavoriteSnapshot.builder()
                .appointment(appointment)
                .variant(variant)
                .quantityAtBooking(3)
                .inStockAtBooking(true)
                .build();
        when(notificationLogRepository.findByStatusAndScheduledForLessThanEqual(
                any(NotificationStatus.class), any(LocalDateTime.class)))
                .thenReturn(List.of(due));
        when(appointmentFavoriteSnapshotRepository.findByAppointmentId(appointment.getId()))
                .thenReturn(List.of(snapshot));

        notificationService.processDueNotifications();

        assertThat(due.getStatus()).isEqualTo(NotificationStatus.SENT);
        assertThat(due.getBody()).contains("Spring Dress", "is now out of stock");
        verify(notificationLogRepository).save(due);
    }

    @Test
    void processDueNotificationsContinuesAfterOneNotificationFails() {
        Appointment appointment = appointment();
        NotificationLog invalid = notificationLog(
                appointment,
                NotificationType.APPOINTMENT_REMINDER,
                NotificationStatus.PENDING);
        invalid.setAppointment(null);
        NotificationLog valid = notificationLog(
                appointment,
                NotificationType.APPOINTMENT_REMINDER,
                NotificationStatus.PENDING);
        when(notificationLogRepository.findByStatusAndScheduledForLessThanEqual(
                any(NotificationStatus.class), any(LocalDateTime.class)))
                .thenReturn(List.of(invalid, valid));

        notificationService.processDueNotifications();

        assertThat(invalid.getStatus()).isEqualTo(NotificationStatus.FAILED);
        assertThat(valid.getStatus()).isEqualTo(NotificationStatus.SENT);
        verify(notificationLogRepository).save(invalid);
        verify(notificationLogRepository).save(valid);
    }

    @Test
    void skipPendingAppointmentRemindersMarksScheduledRemindersSkipped() {
        Appointment appointment = appointment();
        NotificationLog appointmentReminder = notificationLog(
                appointment,
                NotificationType.APPOINTMENT_REMINDER,
                NotificationStatus.PENDING);
        NotificationLog stockReminder = notificationLog(
                appointment,
                NotificationType.STOCK_STATUS_REMINDER,
                NotificationStatus.PENDING);
        when(notificationLogRepository.findByAppointmentIdAndStatusAndNotificationTypeIn(
                appointment.getId(),
                NotificationStatus.PENDING,
                List.of(NotificationType.APPOINTMENT_REMINDER, NotificationType.STOCK_STATUS_REMINDER)))
                .thenReturn(List.of(appointmentReminder, stockReminder));

        notificationService.skipPendingAppointmentReminders(appointment.getId());

        assertThat(appointmentReminder.getStatus()).isEqualTo(NotificationStatus.SKIPPED);
        assertThat(stockReminder.getStatus()).isEqualTo(NotificationStatus.SKIPPED);
        assertThat(appointmentReminder.getErrorMessage()).isNull();
        assertThat(stockReminder.getErrorMessage()).isNull();
        verify(notificationLogRepository).save(appointmentReminder);
        verify(notificationLogRepository).save(stockReminder);
    }

    private Appointment appointment() {
        User customer = User.builder()
                .id(UUID.randomUUID())
                .fullName("Taylor Customer")
                .email("taylor@example.com")
                .passwordHash("hash")
                .role(Role.CUSTOMER)
                .isActive(true)
                .build();
        return Appointment.builder()
                .id(UUID.randomUUID())
                .customer(customer)
                .appointmentDate(LocalDate.now().plusDays(2))
                .startTime(LocalTime.of(10, 0))
                .endTime(LocalTime.of(10, 30))
                .status(AppointmentStatus.PENDING)
                .build();
    }

    private NotificationLog notificationLog(
            Appointment appointment,
            NotificationType type,
            NotificationStatus status) {
        return NotificationLog.builder()
                .id(UUID.randomUUID())
                .recipientUser(appointment.getCustomer())
                .appointment(appointment)
                .recipientEmail(appointment.getCustomer().getEmail())
                .notificationType(type)
                .subject("Subject")
                .body("Body")
                .status(status)
                .scheduledFor(LocalDateTime.now().minusMinutes(1))
                .createdAt(LocalDateTime.now())
                .build();
    }
}
