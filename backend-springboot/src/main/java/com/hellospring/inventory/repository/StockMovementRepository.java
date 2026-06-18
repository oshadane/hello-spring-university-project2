package com.hellospring.inventory.repository;

import com.hellospring.inventory.entity.StockMovement;
import com.hellospring.inventory.entity.StockMovementType;
import java.time.LocalDateTime;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockMovementRepository extends JpaRepository<StockMovement, UUID> {

    long countByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    long countByMovementTypeAndCreatedAtBetween(
            StockMovementType movementType,
            LocalDateTime start,
            LocalDateTime end);

    Page<StockMovement> findByVariantId(UUID variantId, Pageable pageable);

    Page<StockMovement> findByMovementType(StockMovementType movementType, Pageable pageable);

    Page<StockMovement> findByVariantIdAndMovementType(
            UUID variantId,
            StockMovementType movementType,
            Pageable pageable);
}
