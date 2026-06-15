package com.hellospring.shop.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hellospring.shop.dto.ShopStatusResponse;
import com.hellospring.shop.service.ShopSettingsService;
import org.junit.jupiter.api.BeforeEach;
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
class ShopSettingsControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ShopSettingsService shopSettingsService;

    private ShopStatusResponse response;

    @BeforeEach
    void setUp() {
        response = new ShopStatusResponse(
                false,
                "Shop status is not available",
                "09:00",
                "18:00",
                "Asia/Colombo",
                "",
                "",
                30,
                null);
    }

    @Test
    void shopStatusAllowsUnauthenticatedUsers() throws Exception {
        when(shopSettingsService.getShopStatus()).thenReturn(response);

        mockMvc.perform(get("/api/shop/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.open").value(false));
    }

    @Test
    void shopStatusUpdateRejectsUnauthenticatedUsers() throws Exception {
        mockMvc.perform(put("/api/admin/shop/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"open\":true}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void shopStatusUpdateRejectsCustomers() throws Exception {
        mockMvc.perform(put("/api/admin/shop/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"open\":true}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "STOCK_MANAGER")
    void shopStatusUpdateRejectsStockManagers() throws Exception {
        mockMvc.perform(put("/api/admin/shop/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"open\":true}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void shopStatusUpdateAllowsOwners() throws Exception {
        when(shopSettingsService.updateShopStatus(any())).thenReturn(response);

        mockMvc.perform(put("/api/admin/shop/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"open\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Shop status updated successfully"));
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void invalidTimeReturnsBadRequest() throws Exception {
        mockMvc.perform(put("/api/admin/shop/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"openTime\":\"25:00\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Validation failed"));

        verify(shopSettingsService, never()).updateShopStatus(any());
    }
}
