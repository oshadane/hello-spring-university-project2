package com.hellospring.notification.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hellospring.notification.service.NotificationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.data.domain.Page;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class NotificationControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private NotificationService notificationService;

    @Test
    void notificationLogsRejectUnauthenticatedUsers() throws Exception {
        mockMvc.perform(get("/api/admin/notifications/logs"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void notificationLogsRejectCustomers() throws Exception {
        mockMvc.perform(get("/api/admin/notifications/logs"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "STOCK_MANAGER")
    void notificationLogsRejectStockManagers() throws Exception {
        mockMvc.perform(get("/api/admin/notifications/logs"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void notificationLogsAllowOwners() throws Exception {
        when(notificationService.getNotificationLogs(any(), any(), any())).thenReturn(Page.empty());

        mockMvc.perform(get("/api/admin/notifications/logs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Notification logs retrieved successfully"));
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void processDueAllowsOwners() throws Exception {
        mockMvc.perform(post("/api/admin/notifications/process-due"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}
