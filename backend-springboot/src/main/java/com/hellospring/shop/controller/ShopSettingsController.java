package com.hellospring.shop.controller;

import com.hellospring.common.response.ApiResponse;
import com.hellospring.shop.dto.ShopStatusResponse;
import com.hellospring.shop.dto.UpdateShopStatusRequest;
import com.hellospring.shop.service.ShopSettingsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class ShopSettingsController {

    private final ShopSettingsService shopSettingsService;

    @GetMapping("/api/shop/status")
    public ResponseEntity<ApiResponse<ShopStatusResponse>> getShopStatus() {
        return ResponseEntity.ok(ApiResponse.success(
                "Shop status retrieved successfully",
                shopSettingsService.getShopStatus()));
    }

    @PutMapping("/api/admin/shop/status")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<ShopStatusResponse>> updateShopStatus(
            @Valid @RequestBody UpdateShopStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                "Shop status updated successfully",
                shopSettingsService.updateShopStatus(request)));
    }
}
