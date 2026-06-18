package com.hellospring.inventory.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hellospring.auth.security.CustomUserDetails;
import com.hellospring.common.exception.BadRequestException;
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
import com.hellospring.user.entity.Role;
import com.hellospring.user.entity.User;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

@ExtendWith(MockitoExtension.class)
class InventoryServiceTest {

    @Mock
    private StockMovementRepository stockMovementRepository;

    @Mock
    private ProductVariantRepository productVariantRepository;

    private InventoryService inventoryService;

    @BeforeEach
    void setUp() {
        inventoryService = new InventoryService(
                stockMovementRepository,
                productVariantRepository,
                new InventoryMapper());
        lenient().when(stockMovementRepository.saveAndFlush(any(StockMovement.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void addStockIncreasesAvailableQuantityAndRecordsAuthenticatedUser() {
        UUID variantId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        ProductVariant variant = variant(variantId, 5, 1);
        authenticate(userId);
        when(productVariantRepository.findByIdForUpdate(variantId)).thenReturn(Optional.of(variant));

        StockMovementResponse response = inventoryService.addStock(new StockInRequest(variantId, 4, "Delivery"));

        assertThat(variant.getAvailableQuantity()).isEqualTo(9);
        assertThat(response.movementType()).isEqualTo(StockMovementType.STOCK_IN);
        assertThat(response.quantity()).isEqualTo(4);
        assertThat(response.performedBy()).isEqualTo(userId);
        verify(productVariantRepository).save(variant);
    }

    @Test
    void markDamagedMovesQuantityFromAvailableToDamaged() {
        UUID variantId = UUID.randomUUID();
        ProductVariant variant = variant(variantId, 5, 1);
        when(productVariantRepository.findByIdForUpdate(variantId)).thenReturn(Optional.of(variant));

        StockMovementResponse response =
                inventoryService.markDamaged(new MarkDamagedRequest(variantId, 2, "Display damage"));

        assertThat(variant.getAvailableQuantity()).isEqualTo(3);
        assertThat(variant.getDamagedQuantity()).isEqualTo(3);
        assertThat(response.movementType()).isEqualTo(StockMovementType.DAMAGED);
        assertThat(response.quantity()).isEqualTo(2);
    }

    @Test
    void markDamagedRejectsQuantityAboveAvailableStock() {
        UUID variantId = UUID.randomUUID();
        ProductVariant variant = variant(variantId, 1, 0);
        when(productVariantRepository.findByIdForUpdate(variantId)).thenReturn(Optional.of(variant));

        assertThatThrownBy(() ->
                inventoryService.markDamaged(new MarkDamagedRequest(variantId, 2, "Display damage")))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Damaged quantity exceeds available quantity");

        assertThat(variant.getAvailableQuantity()).isEqualTo(1);
        verify(stockMovementRepository, never()).saveAndFlush(any(StockMovement.class));
    }

    @Test
    void adjustStockSetsAvailableQuantityAndRecordsAbsoluteDifference() {
        UUID variantId = UUID.randomUUID();
        ProductVariant variant = variant(variantId, 8, 0);
        when(productVariantRepository.findByIdForUpdate(variantId)).thenReturn(Optional.of(variant));

        StockMovementResponse response =
                inventoryService.adjustStock(new AdjustStockRequest(variantId, 3, "Stock count"));

        assertThat(variant.getAvailableQuantity()).isEqualTo(3);
        assertThat(response.movementType()).isEqualTo(StockMovementType.ADJUSTMENT);
        assertThat(response.quantity()).isEqualTo(5);
    }

    @Test
    void adjustStockRejectsNoChange() {
        UUID variantId = UUID.randomUUID();
        ProductVariant variant = variant(variantId, 5, 0);
        when(productVariantRepository.findByIdForUpdate(variantId)).thenReturn(Optional.of(variant));

        assertThatThrownBy(() ->
                inventoryService.adjustStock(new AdjustStockRequest(variantId, 5, "Stock count")))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("No stock change detected");

        verify(stockMovementRepository, never()).saveAndFlush(any(StockMovement.class));
    }

    @Test
    void updateVariantQuantitiesSetsAllQuantityColumnsAndRecordsAdjustment() {
        UUID variantId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        ProductVariant variant = variant(variantId, 8, 1);
        variant.setReservedQuantity(2);
        variant.setLowStockThreshold(3);
        authenticate(userId);
        when(productVariantRepository.findByIdForUpdate(variantId)).thenReturn(Optional.of(variant));

        VariantQuantitiesResponse response = inventoryService.updateVariantQuantities(
                new UpdateVariantQuantitiesRequest(variantId, 10, 1, 1, 5, "Full stock count"));

        assertThat(response.availableQuantity()).isEqualTo(10);
        assertThat(response.damagedQuantity()).isEqualTo(1);
        assertThat(response.reservedQuantity()).isEqualTo(1);
        assertThat(response.lowStockThreshold()).isEqualTo(5);
        assertThat(variant.getAvailableQuantity()).isEqualTo(10);
        assertThat(variant.getDamagedQuantity()).isEqualTo(1);
        assertThat(variant.getReservedQuantity()).isEqualTo(1);
        assertThat(variant.getLowStockThreshold()).isEqualTo(5);

        ArgumentCaptor<StockMovement> movementCaptor = ArgumentCaptor.forClass(StockMovement.class);
        verify(stockMovementRepository).saveAndFlush(movementCaptor.capture());
        StockMovement movement = movementCaptor.getValue();
        assertThat(movement.getMovementType()).isEqualTo(StockMovementType.ADJUSTMENT);
        assertThat(movement.getQuantity()).isEqualTo(3);
        assertThat(movement.getReason()).isEqualTo("Full stock count");
        assertThat(movement.getPerformedBy()).isEqualTo(userId);
    }

    @Test
    void updateVariantQuantitiesRejectsDamagedQuantityChange() {
        UUID variantId = UUID.randomUUID();
        ProductVariant variant = variant(variantId, 8, 1);
        variant.setReservedQuantity(2);
        variant.setLowStockThreshold(3);
        when(productVariantRepository.findByIdForUpdate(variantId)).thenReturn(Optional.of(variant));

        assertThatThrownBy(() -> inventoryService.updateVariantQuantities(
                new UpdateVariantQuantitiesRequest(variantId, 10, 4, 1, 5, "Changing damaged stock")))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Damaged quantity cannot be adjusted directly. Use the inventory mark-damaged endpoint instead.");

        verify(stockMovementRepository, never()).saveAndFlush(any(StockMovement.class));
    }

    @Test
    void updateVariantQuantitiesAllowsThresholdOnlyChangeWithoutStockMovement() {
        UUID variantId = UUID.randomUUID();
        ProductVariant variant = variant(variantId, 8, 1);
        variant.setReservedQuantity(2);
        variant.setLowStockThreshold(3);
        when(productVariantRepository.findByIdForUpdate(variantId)).thenReturn(Optional.of(variant));

        VariantQuantitiesResponse response = inventoryService.updateVariantQuantities(
                new UpdateVariantQuantitiesRequest(variantId, 8, 1, 2, 6, "Threshold correction"));

        assertThat(response.lowStockThreshold()).isEqualTo(6);
        assertThat(variant.getLowStockThreshold()).isEqualTo(6);
        verify(productVariantRepository).save(variant);
        verify(stockMovementRepository, never()).saveAndFlush(any(StockMovement.class));
    }

    @Test
    void updateVariantQuantitiesRejectsNoChange() {
        UUID variantId = UUID.randomUUID();
        ProductVariant variant = variant(variantId, 8, 1);
        variant.setReservedQuantity(2);
        variant.setLowStockThreshold(3);
        when(productVariantRepository.findByIdForUpdate(variantId)).thenReturn(Optional.of(variant));

        assertThatThrownBy(() -> inventoryService.updateVariantQuantities(
                new UpdateVariantQuantitiesRequest(variantId, 8, 1, 2, 3, "No change")))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("No quantity change detected");

        verify(stockMovementRepository, never()).saveAndFlush(any(StockMovement.class));
    }

    @Test
    void getStockMovementsFiltersByVariantAndMovementType() {
        UUID variantId = UUID.randomUUID();
        PageRequest pageable = PageRequest.of(0, 10);
        StockMovement movement = StockMovement.builder()
                .variant(variant(variantId, 5, 0))
                .movementType(StockMovementType.STOCK_IN)
                .quantity(5)
                .build();
        when(stockMovementRepository.findByVariantIdAndMovementType(
                variantId, StockMovementType.STOCK_IN, pageable))
                .thenReturn(new PageImpl<>(List.of(movement)));

        inventoryService.getStockMovements(variantId, StockMovementType.STOCK_IN, pageable);

        verify(stockMovementRepository).findByVariantIdAndMovementType(
                variantId, StockMovementType.STOCK_IN, pageable);
    }

    private ProductVariant variant(UUID id, int availableQuantity, int damagedQuantity) {
        return ProductVariant.builder()
                .id(id)
                .sku("HS-TEST-SKU")
                .availableQuantity(availableQuantity)
                .damagedQuantity(damagedQuantity)
                .reservedQuantity(0)
                .lowStockThreshold(2)
                .isActive(true)
                .build();
    }

    private void authenticate(UUID userId) {
        User user = User.builder()
                .id(userId)
                .email("owner@example.com")
                .passwordHash("hash")
                .role(Role.OWNER)
                .isActive(true)
                .build();
        CustomUserDetails userDetails = new CustomUserDetails(user);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities()));
    }
}
