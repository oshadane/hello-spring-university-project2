package com.hellospring.chatbot.service;

import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class ChatbotConversationMaintenanceService {

    private final ChatbotService chatbotService;

    @Value("${app.chatbot.auto-close-after-hours:24}")
    private long autoCloseAfterHours;

    @Scheduled(
            initialDelayString = "${app.chatbot.auto-close-initial-delay-ms:60000}",
            fixedDelayString = "${app.chatbot.auto-close-check-delay-ms:3600000}")
    public void closeInactiveConversations() {
        if (autoCloseAfterHours < 1) {
            return;
        }

        LocalDateTime cutoff = LocalDateTime.now().minusHours(autoCloseAfterHours);
        int closedCount = chatbotService.closeInactiveConversations(cutoff);

        if (closedCount > 0) {
            log.info("Closed {} inactive chatbot conversations older than {} hours", closedCount, autoCloseAfterHours);
        }
    }
}
