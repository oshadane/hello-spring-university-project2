package com.hellospring.appointment.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hellospring.appointment.dto.AvailableSlotResponse;
import com.hellospring.appointment.service.AppointmentService;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class AppointmentControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AppointmentService appointmentService;

    @Test
    void appointmentsRejectUnauthenticatedUsers() throws Exception {
        mockMvc.perform(get("/api/appointments/my"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "STOCK_MANAGER")
    void appointmentsRejectStockManagers() throws Exception {
        mockMvc.perform(get("/api/appointments/my"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void availableSlotsAllowCustomers() throws Exception {
        LocalDate date = LocalDate.now().plusDays(1);
        when(appointmentService.getAvailableSlots(date)).thenReturn(List.of());

        mockMvc.perform(get("/api/appointments/available-slots").param("date", date.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Available appointment slots retrieved successfully"));
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void availableSlotsRejectMissingDate() throws Exception {
        mockMvc.perform(get("/api/appointments/available-slots"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "STOCK_MANAGER")
    void appointmentSlotCreationRejectsStockManagers() throws Exception {
        mockMvc.perform(post("/api/admin/appointment-slots")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(slotRequestJson()))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void appointmentSlotCreationAllowsOwners() throws Exception {
        LocalDate date = LocalDate.now().plusDays(1);
        when(appointmentService.createAppointmentSlot(any())).thenReturn(new AvailableSlotResponse(
                UUID.randomUUID(),
                date,
                LocalTime.of(10, 0),
                LocalTime.of(10, 30),
                2,
                0,
                2,
                true));

        mockMvc.perform(post("/api/admin/appointment-slots")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(slotRequestJson()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true));
    }

    private String slotRequestJson() {
        return """
                {
                  "slotDate": "%s",
                  "startTime": "10:00:00",
                  "endTime": "10:30:00",
                  "capacity": 2
                }
                """.formatted(LocalDate.now().plusDays(1));
    }
}
