package com.hellospring.order.mapper;

import com.hellospring.order.dto.OrderItemResponse;
import com.hellospring.order.dto.OrderResponse;
import com.hellospring.order.entity.Order;
import com.hellospring.order.entity.OrderItem;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class OrderMapper {

    public OrderResponse toResponse(Order order, List<OrderItem> items) {
        if (order == null) {
            return null;
        }

        List<OrderItemResponse> itemResponses = items != null 
                ? items.stream().map(this::toItemResponse).toList() 
                : List.of();
                
        int totalItems = itemResponses.stream().mapToInt(OrderItemResponse::quantity).sum();

        return new OrderResponse(
                order.getId(),
                order.getOrderNumber(),
                order.getCustomer() != null ? order.getCustomer().getId() : null,
                order.getStatus(),
                order.getSubtotal(),
                order.getTotalAmount(),
                order.getCustomerNote(),
                itemResponses,
                totalItems,
                order.getCreatedAt(),
                order.getUpdatedAt(),
                order.getCancelledAt()
        );
    }

    public OrderItemResponse toItemResponse(OrderItem item) {
        if (item == null) {
            return null;
        }

        return new OrderItemResponse(
                item.getId(),
                item.getVariant() != null ? item.getVariant().getId() : null,
                item.getProductNameSnapshot(),
                item.getCategoryNameSnapshot(),
                item.getSkuSnapshot(),
                item.getSizeSnapshot(),
                item.getColorSnapshot(),
                item.getUnitPriceSnapshot(),
                item.getQuantity(),
                item.getLineTotal(),
                item.getImageUrlSnapshot(),
                item.getCreatedAt()
        );
    }
}
