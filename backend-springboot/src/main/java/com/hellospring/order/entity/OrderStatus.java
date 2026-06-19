package com.hellospring.order.entity;

public enum OrderStatus {
    PENDING_PAYMENT,
    PENDING_BANK_TRANSFER,
    CONFIRMED,
    PROCESSING,
    READY_FOR_PICKUP,
    COMPLETED,
    CANCELLED
}
