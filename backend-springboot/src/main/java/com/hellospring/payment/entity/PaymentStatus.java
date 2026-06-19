package com.hellospring.payment.entity;

public enum PaymentStatus {
    PENDING,
    AWAITING_BANK_TRANSFER,
    BANK_TRANSFER_SUBMITTED,
    VERIFIED,
    REJECTED,
    CASH_ON_DELIVERY,
    CANCELLED
}
