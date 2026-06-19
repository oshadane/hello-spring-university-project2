package com.hellospring.order.controller;

import com.hellospring.common.response.ApiResponse;
import com.hellospring.order.dto.CreateOrderFromCartRequest;
import com.hellospring.order.dto.OrderResponse;
import com.hellospring.order.service.OrderService;
import jakarta.validation.Valid;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping("/from-cart")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<OrderResponse> createOrderFromCart(@Valid @RequestBody CreateOrderFromCartRequest request) {
        OrderResponse response = orderService.createOrderFromCart(request);
        return ApiResponse.success("Order created successfully", response);
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<Page<OrderResponse>> getMyOrders(Pageable pageable) {
        Page<OrderResponse> response = orderService.getMyOrders(pageable);
        return ApiResponse.success("Orders retrieved successfully", response);
    }

    @GetMapping("/{orderId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<OrderResponse> getMyOrder(@PathVariable UUID orderId) {
        OrderResponse response = orderService.getMyOrder(orderId);
        return ApiResponse.success("Order retrieved successfully", response);
    }

    @PostMapping("/{orderId}/cancel")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<OrderResponse> cancelMyOrder(@PathVariable UUID orderId) {
        OrderResponse response = orderService.cancelMyOrder(orderId);
        return ApiResponse.success("Order cancelled successfully", response);
    }
}
