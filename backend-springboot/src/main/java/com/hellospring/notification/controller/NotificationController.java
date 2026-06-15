package com.hellospring.notification.controller;

import com.hellospring.common.response.ApiResponse;
import com.hellospring.notification.dto.NotificationLogResponse;
import com.hellospring.notification.entity.NotificationStatus;
import com.hellospring.notification.entity.NotificationType;
import com.hellospring.notification.service.NotificationService;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/notifications")
@RequiredArgsConstructor
@PreAuthorize("hasRole('OWNER')")
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/logs")
    public ResponseEntity<ApiResponse<Page<NotificationLogResponse>>> getNotificationLogs(
            @RequestParam(required = false) NotificationStatus status,
            @RequestParam(required = false) NotificationType type,
            Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(
                "Notification logs retrieved successfully",
                notificationService.getNotificationLogs(status, type, pageable)));
    }

    @PostMapping("/appointments/{appointmentId}/confirmation")
    public ResponseEntity<ApiResponse<NotificationLogResponse>> sendAppointmentConfirmation(
            @PathVariable UUID appointmentId) {
        return ResponseEntity.ok(ApiResponse.success(
                "Appointment confirmation processed",
                notificationService.sendAppointmentConfirmation(appointmentId)));
    }

    @PostMapping("/appointments/{appointmentId}/schedule-reminder")
    public ResponseEntity<ApiResponse<NotificationLogResponse>> scheduleAppointmentReminder(
            @PathVariable UUID appointmentId) {
        return ResponseEntity.ok(ApiResponse.success(
                "Appointment reminder scheduled",
                notificationService.scheduleAppointmentReminder(appointmentId)));
    }

    @PostMapping("/process-due")
    public ResponseEntity<ApiResponse<Void>> processDueNotifications() {
        notificationService.processDueNotifications();
        return ResponseEntity.ok(ApiResponse.success("Due notifications processed"));
    }
}
