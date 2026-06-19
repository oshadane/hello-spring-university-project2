package com.hellospring.dashboard.controller;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hellospring.dashboard.dto.AiDashboardStatsResponse;
import com.hellospring.dashboard.dto.AppointmentDashboardStatsResponse;
import com.hellospring.dashboard.dto.DashboardSummaryResponse;
import com.hellospring.dashboard.dto.InventoryDashboardStatsResponse;
import com.hellospring.dashboard.dto.NotificationDashboardStatsResponse;
import com.hellospring.dashboard.dto.ProductDashboardStatsResponse;
import com.hellospring.dashboard.dto.ShopDashboardStatusResponse;
import com.hellospring.dashboard.service.DashboardService;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class DashboardControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private DashboardService dashboardService;

    private DashboardSummaryResponse summaryResponse;

    @BeforeEach
    void setUp() {
        summaryResponse = new DashboardSummaryResponse(
                new ProductDashboardStatsResponse(0, 0, 0, 0, 0, 0, 0, 0),
                new InventoryDashboardStatsResponse(0, 0, 0, 0, 0, 0, 0, 0),
                new AppointmentDashboardStatsResponse(0L, 0L, 0L, 0L, 0L, 0L, 0L, 0L, 0L, 0L),
                new NotificationDashboardStatsResponse(0, 0, 0, 0, 0),
                new AiDashboardStatsResponse(0, 0, 0, 0, 0, 0, 0),
                new ShopDashboardStatusResponse(false, "Shop status is not available", "09:00", "18:00", "Asia/Colombo"),
                List.of(),
                List.of(),
                LocalDateTime.now());
    }

    @Test
    void dashboardSummaryRejectsUnauthenticatedUsers() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard/summary"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void dashboardSummaryRejectsCustomers() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard/summary"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "STOCK_MANAGER")
    void dashboardSummaryRejectsStockManagers() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard/summary"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void dashboardSummaryAllowsOwners() throws Exception {
        when(dashboardService.getSummary()).thenReturn(summaryResponse);

        mockMvc.perform(get("/api/admin/dashboard/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Dashboard summary retrieved successfully"))
                .andExpect(jsonPath("$.data.productStats.totalProducts").value(0))
                .andExpect(jsonPath("$.data.shopStatus.timezone").value("Asia/Colombo"));
    }
}
