package com.hellospring.notification.job;

import com.hellospring.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AppointmentReminderJob {

    private final NotificationService notificationService;

    @Scheduled(fixedRate = 300000, initialDelay = 300000)
    public void processDueNotifications() {
        notificationService.processDueNotifications();
    }
}
