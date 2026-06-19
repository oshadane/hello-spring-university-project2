package com.hellospring.payment.dto;

import jakarta.validation.constraints.NotBlank;

public record SubmitBankTransferRequest(
        @NotBlank(message = "Bank transfer reference or slip is required")
        String bankTransferReference,
        
        String bankSlipImageUrl
) {}
