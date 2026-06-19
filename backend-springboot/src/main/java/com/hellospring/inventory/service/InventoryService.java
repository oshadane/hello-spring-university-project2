package com.hellospring.inventory.service;

import com.hellospring.auth.security.CustomUserDetails;
import com.hellospring.common.exception.BadRequestException;
import com.hellospring.common.exception.ResourceNotFoundException;
import com.hellospring.inventory.dto.AdjustStockRequest;
import com.hellospring.inventory.dto.MarkDamagedRequest;
import com.hellospring.inventory.dto.StockInRequest;
import com.hellospring.inventory.dto.StockMovementResponse;
import com.hellospring.inventory.dto.UpdateVariantQuantitiesRequest;
import com.hellospring.inventory.dto.VariantQuantitiesResponse;
import com.hellospring.inventory.entity.StockMovement;
import com.hellospring.inventory.entity.StockMovementType;
import com.hellospring.inventory.mapper.InventoryMapper;
import com.hellospring.inventory.repository.StockMovementRepository;
import com.hellospring.product.entity.ProductVariant;
import com.hellospring.product.repository.ProductVariantRepository;
import jakarta.validation.Valid;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

@Service
@RequiredArgsConstructor
@Validated
public class InventoryService {

    private static final String VARIANT_NOT_FOUND_MESSAGE = "Product variant not found";

    private final StockMovementRepository stockMovementRepository;
    private final ProductVariantRepository productVariantRepository;
    private final InventoryMapper inventoryMapper;

    @Transactional
    public StockMovementResponse addStock(@Valid StockInRequest request) {
        ProductVariant variant = findVariantForUpdate(request.variantId());
        variant.setAvailableQuantity(variant.getAvailableQuantity() + request.quantity());

        return saveMovement(variant, StockMovementType.STOCK_IN, request.quantity(), request.reason());
    }

    @Transactional
    public StockMovementResponse markDamaged(@Valid MarkDamagedRequest request) {
        ProductVariant variant = findVariantForUpdate(request.variantId());
        if (request.quantity() > variant.getAvailableQuantity()) {
            throw new BadRequestException("Damaged quantity exceeds available quantity");
        }

        variant.setAvailableQuantity(variant.getAvailableQuantity() - request.quantity());
        variant.setDamagedQuantity(variant.getDamagedQuantity() + request.quantity());

        return saveMovement(variant, StockMovementType.DAMAGED, request.quantity(), request.reason());
    }

    @Transactional
    public StockMovementResponse adjustStock(@Valid AdjustStockRequest request) {
        ProductVariant variant = findVariantForUpdate(request.variantId());
        int oldQuantity = variant.getAvailableQuantity();
        int newQuantity = request.newAvailableQuantity();
        if (oldQuantity == newQuantity) {
            throw new BadRequestException("No stock change detected");
        }

        int difference = Math.abs(oldQuantity - newQuantity);
        variant.setAvailableQuantity(newQuantity);

        return saveMovement(variant, StockMovementType.ADJUSTMENT, difference, request.reason());
    }

    @Transactional
    public VariantQuantitiesResponse updateVariantQuantities(@Valid UpdateVariantQuantitiesRequest request) {
        ProductVariant variant = findVariantForUpdate(request.variantId());

        if (!variant.getDamagedQuantity().equals(request.damagedQuantity())) {
            throw new BadRequestException("Damaged quantity cannot be adjusted directly. Use the inventory mark-damaged endpoint instead.");
        }

        int availableDifference = Math.abs(variant.getAvailableQuantity() - request.availableQuantity());
        int damagedDifference = Math.abs(variant.getDamagedQuantity() - request.damagedQuantity());
        int reservedDifference = Math.abs(variant.getReservedQuantity() - request.reservedQuantity());
        boolean thresholdChanged = !variant.getLowStockThreshold().equals(request.lowStockThreshold());
        int stockDifference = availableDifference + damagedDifference + reservedDifference;

        if (stockDifference == 0 && !thresholdChanged) {
            throw new BadRequestException("No quantity change detected");
        }

        variant.setAvailableQuantity(request.availableQuantity());
        variant.setDamagedQuantity(request.damagedQuantity());
        variant.setReservedQuantity(request.reservedQuantity());
        variant.setLowStockThreshold(request.lowStockThreshold());

        productVariantRepository.save(variant);

        if (stockDifference > 0) {
            StockMovement movement = StockMovement.builder()
                    .variant(variant)
                    .movementType(StockMovementType.ADJUSTMENT)
                    .quantity(stockDifference)
                    .reason(request.reason())
                    .performedBy(getCurrentUserId())
                    .build();
            stockMovementRepository.saveAndFlush(movement);
        }

        return new VariantQuantitiesResponse(
                variant.getId(),
                variant.getSku(),
                variant.getAvailableQuantity(),
                variant.getDamagedQuantity(),
                variant.getReservedQuantity(),
                variant.getLowStockThreshold());
    }

    @Transactional(readOnly = true)
    public Page<StockMovementResponse> getStockMovements(
            UUID variantId,
            StockMovementType movementType,
            Pageable pageable) {
        Page<StockMovement> movements;

        if (variantId != null && movementType != null) {
            movements = stockMovementRepository.findByVariantIdAndMovementType(variantId, movementType, pageable);
        } else if (variantId != null) {
            movements = stockMovementRepository.findByVariantId(variantId, pageable);
        } else if (movementType != null) {
            movements = stockMovementRepository.findByMovementType(movementType, pageable);
        } else {
            movements = stockMovementRepository.findAll(pageable);
        }

        return movements.map(inventoryMapper::toResponse);
    }

    private ProductVariant findVariantForUpdate(UUID variantId) {
        return productVariantRepository.findByIdForUpdate(variantId)
                .orElseThrow(() -> new ResourceNotFoundException(VARIANT_NOT_FOUND_MESSAGE));
    }

    @Transactional
    public void reserveStock(ProductVariant variant, int quantity, String reason, UUID performedBy) {
        if (quantity > variant.getAvailableQuantity()) {
            throw new BadRequestException("Not enough available stock to reserve");
        }
        variant.setAvailableQuantity(variant.getAvailableQuantity() - quantity);
        variant.setReservedQuantity(variant.getReservedQuantity() + quantity);
        
        productVariantRepository.save(variant);

        StockMovement movement = StockMovement.builder()
                .variant(variant)
                .movementType(StockMovementType.RESERVED)
                .quantity(quantity)
                .reason(reason)
                .performedBy(performedBy)
                .build();
        stockMovementRepository.saveAndFlush(movement);
    }

    @Transactional
    public void releaseReservedStock(ProductVariant variant, int quantity, String reason, UUID performedBy) {
        if (quantity > variant.getReservedQuantity()) {
            throw new BadRequestException("Release quantity exceeds reserved quantity");
        }
        variant.setAvailableQuantity(variant.getAvailableQuantity() + quantity);
        variant.setReservedQuantity(variant.getReservedQuantity() - quantity);
        
        productVariantRepository.save(variant);

        StockMovement movement = StockMovement.builder()
                .variant(variant)
                .movementType(StockMovementType.RESERVATION_RELEASED)
                .quantity(quantity)
                .reason(reason)
                .performedBy(performedBy)
                .build();
        stockMovementRepository.saveAndFlush(movement);
    }

    private StockMovementResponse saveMovement(
            ProductVariant variant,
            StockMovementType movementType,
            int quantity,
            String reason) {
        productVariantRepository.save(variant);

        StockMovement movement = StockMovement.builder()
                .variant(variant)
                .movementType(movementType)
                .quantity(quantity)
                .reason(reason)
                .performedBy(getCurrentUserId())
                .build();

        return inventoryMapper.toResponse(stockMovementRepository.saveAndFlush(movement));
    }

    private UUID getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof CustomUserDetails userDetails) {
            return userDetails.getUserId();
        }
        return null;
    }
}
