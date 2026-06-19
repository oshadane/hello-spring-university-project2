package com.hellospring.payment.dto;

import jakarta.validation.constraints.NotBlank;

public record AdminRejectBankTransferRequest(
        @NotBlank(message = "Rejection reason is required")
        String rejectionReason
) {}
