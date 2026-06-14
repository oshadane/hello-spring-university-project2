package com.hellospring.inventory.mapper;

import com.hellospring.inventory.dto.StockMovementResponse;
import com.hellospring.inventory.entity.StockMovement;
import org.springframework.stereotype.Component;

@Component
public class InventoryMapper {

    public StockMovementResponse toResponse(StockMovement movement) {
        return new StockMovementResponse(
                movement.getId(),
                movement.getVariant().getId(),
                movement.getVariant().getSku(),
                movement.getMovementType(),
                movement.getQuantity(),
                movement.getReason(),
                movement.getPerformedBy(),
                movement.getCreatedAt());
    }
}
