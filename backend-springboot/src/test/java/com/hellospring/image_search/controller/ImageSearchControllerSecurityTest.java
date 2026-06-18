package com.hellospring.image_search.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.nullable;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hellospring.image_search.dto.ImageSearchResponse;
import com.hellospring.image_search.service.ImageSearchService;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class ImageSearchControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ImageSearchService imageSearchService;

    private ImageSearchResponse searchResponse;

    @BeforeEach
    void setUp() {
        searchResponse = new ImageSearchResponse(
                UUID.randomUUID(),
                "dress",
                new BigDecimal("0.8700"),
                List.of(),
                LocalDateTime.now());
    }

    @Test
    void imageSearchAllowsGuests() throws Exception {
        when(imageSearchService.searchByImage(any(), nullable(String.class))).thenReturn(searchResponse);
        MockMultipartFile image = new MockMultipartFile("image", "dress.png", "image/png", new byte[] {1});

        mockMvc.perform(multipart("/api/image-search").file(image))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.predictedLabel").value("dress"));
    }

    @Test
    void myLogsRejectUnauthenticatedUsers() throws Exception {
        mockMvc.perform(get("/api/image-search/my/logs"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void myLogsAllowCustomers() throws Exception {
        when(imageSearchService.getMyImageSearchLogs(any(Pageable.class))).thenReturn(Page.empty());

        mockMvc.perform(get("/api/image-search/my/logs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void myLogsRejectOwners() throws Exception {
        mockMvc.perform(get("/api/image-search/my/logs"))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminLogsRejectUnauthenticatedUsers() throws Exception {
        mockMvc.perform(get("/api/admin/image-search/logs"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void adminLogsRejectCustomers() throws Exception {
        mockMvc.perform(get("/api/admin/image-search/logs"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "STOCK_MANAGER")
    void adminLogsRejectStockManagers() throws Exception {
        mockMvc.perform(get("/api/admin/image-search/logs"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void adminLogsAllowOwners() throws Exception {
        when(imageSearchService.getAdminImageSearchLogs(nullable(com.hellospring.image_search.entity.ImageSearchStatus.class),
                any(Pageable.class))).thenReturn(Page.empty());

        mockMvc.perform(get("/api/admin/image-search/logs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}
