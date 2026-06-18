package com.hellospring.inventory.controller;

import com.hellospring.common.response.ApiResponse;
import com.hellospring.inventory.dto.AdjustStockRequest;
import com.hellospring.inventory.dto.MarkDamagedRequest;
import com.hellospring.inventory.dto.StockInRequest;
import com.hellospring.inventory.dto.StockMovementResponse;
import com.hellospring.inventory.dto.UpdateVariantQuantitiesRequest;
import com.hellospring.inventory.dto.VariantQuantitiesResponse;
import com.hellospring.inventory.entity.StockMovementType;
import com.hellospring.inventory.service.InventoryService;
import jakarta.validation.Valid;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('OWNER', 'STOCK_MANAGER')")
public class InventoryController {

    private final InventoryService inventoryService;

    @PostMapping("/stock-in")
    public ResponseEntity<ApiResponse<StockMovementResponse>> addStock(@Valid @RequestBody StockInRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Stock added successfully", inventoryService.addStock(request)));
    }

    @PostMapping("/mark-damaged")
    public ResponseEntity<ApiResponse<StockMovementResponse>> markDamaged(
            @Valid @RequestBody MarkDamagedRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Stock marked as damaged", inventoryService.markDamaged(request)));
    }

    @PostMapping("/adjust")
    public ResponseEntity<ApiResponse<StockMovementResponse>> adjustStock(
            @Valid @RequestBody AdjustStockRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Stock adjusted successfully", inventoryService.adjustStock(request)));
    }

    @PostMapping("/variant-quantities")
    public ResponseEntity<ApiResponse<VariantQuantitiesResponse>> updateVariantQuantities(
            @Valid @RequestBody UpdateVariantQuantitiesRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                "Variant quantities updated successfully",
                inventoryService.updateVariantQuantities(request)));
    }

    @GetMapping("/movements")
    public ResponseEntity<ApiResponse<Page<StockMovementResponse>>> getStockMovements(
            @RequestParam(required = false) UUID variantId,
            @RequestParam(required = false) StockMovementType movementType,
            Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(
                "Stock movements retrieved successfully",
                inventoryService.getStockMovements(variantId, movementType, pageable)));
    }
}
