package com.hellospring.payment.mapper;

import com.hellospring.payment.dto.PaymentResponse;
import com.hellospring.payment.entity.Payment;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class PaymentMapper {

    public PaymentResponse toResponse(Payment payment) {
        if (payment == null) {
            return null;
        }

        return new PaymentResponse(
                payment.getId(),
                payment.getOrder().getId(),
                payment.getCustomer().getId(),
                payment.getPaymentMethod(),
                payment.getStatus(),
                payment.getAmount(),
                payment.getCurrency(),
                payment.getBankTransferReference(),
                payment.getBankSlipImageUrl(),
                payment.getAdminNote(),
                payment.getRejectionReason(),
                payment.getVerifiedBy() != null ? payment.getVerifiedBy().getId() : null,
                payment.getVerifiedAt(),
                payment.getCreatedAt(),
                payment.getUpdatedAt(),
                payment.getCancelledAt()
        );
    }
}
