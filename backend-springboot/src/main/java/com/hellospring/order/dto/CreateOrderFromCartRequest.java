package com.hellospring.order.dto;

import jakarta.validation.constraints.Size;

public record CreateOrderFromCartRequest(
        @Size(max = 500, message = "Customer note must not exceed 500 characters")
        String customerNote
) {
}
