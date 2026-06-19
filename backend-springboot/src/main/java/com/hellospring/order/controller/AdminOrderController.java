package com.hellospring.order.controller;

import com.hellospring.common.response.ApiResponse;
import com.hellospring.order.dto.OrderResponse;
import com.hellospring.order.entity.OrderStatus;
import com.hellospring.order.service.OrderService;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/orders")
@RequiredArgsConstructor
public class AdminOrderController {

    private final OrderService orderService;

    @GetMapping
    @PreAuthorize("hasRole('OWNER')")
    public ApiResponse<Page<OrderResponse>> getAdminOrders(
            @RequestParam(required = false) OrderStatus status,
            Pageable pageable) {
        Page<OrderResponse> response = orderService.getAdminOrders(status, pageable);
        return ApiResponse.success("Orders retrieved successfully", response);
    }

    @GetMapping("/{orderId}")
    @PreAuthorize("hasRole('OWNER')")
    public ApiResponse<OrderResponse> getAdminOrder(@PathVariable UUID orderId) {
        OrderResponse response = orderService.getAdminOrder(orderId);
        return ApiResponse.success("Order retrieved successfully", response);
    }
}
