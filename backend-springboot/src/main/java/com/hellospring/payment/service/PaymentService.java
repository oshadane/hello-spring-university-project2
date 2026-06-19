package com.hellospring.payment.service;

import com.hellospring.auth.security.CustomUserDetails;
import com.hellospring.common.exception.BadRequestException;
import com.hellospring.common.exception.ResourceNotFoundException;
import com.hellospring.inventory.service.InventoryService;
import com.hellospring.order.dto.OrderResponse;
import com.hellospring.order.entity.Order;
import com.hellospring.order.entity.OrderItem;
import com.hellospring.order.entity.OrderStatus;
import com.hellospring.order.mapper.OrderMapper;
import com.hellospring.order.repository.OrderRepository;
import com.hellospring.payment.dto.*;
import com.hellospring.payment.entity.Payment;
import com.hellospring.payment.entity.PaymentMethod;
import com.hellospring.payment.entity.PaymentStatus;
import com.hellospring.payment.mapper.PaymentMapper;
import com.hellospring.payment.repository.PaymentRepository;
import com.hellospring.user.entity.User;
import com.hellospring.user.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final PaymentMapper paymentMapper;
    private final OrderMapper orderMapper;
    private final InventoryService inventoryService;

    @Transactional
    public PaymentResponse createManualPayment(CreateManualPaymentRequest request) {
        UUID customerId = getCurrentUserId();

        Order order = orderRepository.findById(request.orderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (!order.getCustomer().getId().equals(customerId)) {
            throw new BadRequestException("You don't have permission to pay for this order");
        }

        if (order.getStatus() != OrderStatus.PENDING_PAYMENT) {
            throw new BadRequestException("Order is not in PENDING_PAYMENT state");
        }

        if (paymentRepository.existsByOrderId(order.getId())) {
            throw new BadRequestException("A payment record already exists for this order");
        }

        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        Payment payment = Payment.builder()
                .order(order)
                .customer(customer)
                .paymentMethod(request.paymentMethod())
                .amount(order.getTotalAmount())
                .currency("LKR")
                .build();

        if (request.paymentMethod() == PaymentMethod.CASH_ON_DELIVERY) {
            payment.setStatus(PaymentStatus.CASH_ON_DELIVERY);
            order.setStatus(OrderStatus.CONFIRMED);
        } else if (request.paymentMethod() == PaymentMethod.BANK_TRANSFER) {
            payment.setStatus(PaymentStatus.AWAITING_BANK_TRANSFER);
            order.setStatus(OrderStatus.PENDING_BANK_TRANSFER);
        } else {
            throw new BadRequestException("Unsupported payment method");
        }

        orderRepository.save(order);
        payment = paymentRepository.save(payment);

        return paymentMapper.toResponse(payment);
    }

    @Transactional
    public PaymentResponse submitBankTransfer(UUID paymentId, SubmitBankTransferRequest request) {
        UUID customerId = getCurrentUserId();

        Payment payment = paymentRepository.findByIdAndCustomerId(paymentId, customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found or access denied"));

        if (payment.getPaymentMethod() != PaymentMethod.BANK_TRANSFER) {
            throw new BadRequestException("Payment method is not BANK_TRANSFER");
        }

        if (payment.getStatus() != PaymentStatus.AWAITING_BANK_TRANSFER && payment.getStatus() != PaymentStatus.REJECTED) {
            throw new BadRequestException("Payment is not awaiting bank transfer submission");
        }

        payment.setBankTransferReference(request.bankTransferReference());
        payment.setBankSlipImageUrl(request.bankSlipImageUrl());
        payment.setStatus(PaymentStatus.BANK_TRANSFER_SUBMITTED);

        payment = paymentRepository.save(payment);

        return paymentMapper.toResponse(payment);
    }

    @Transactional(readOnly = true)
    public Page<PaymentResponse> getMyPayments(PaymentStatus status, Pageable pageable) {
        UUID customerId = getCurrentUserId();
        
        Specification<Payment> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("customer").get("id"), customerId));
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return paymentRepository.findAll(spec, pageable)
                .map(paymentMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public PaymentResponse getMyPayment(UUID paymentId) {
        UUID customerId = getCurrentUserId();
        Payment payment = paymentRepository.findByIdAndCustomerId(paymentId, customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found or access denied"));
        return paymentMapper.toResponse(payment);
    }

    @Transactional(readOnly = true)
    public Page<PaymentResponse> getAdminPayments(PaymentStatus status, PaymentMethod method, Pageable pageable) {
        Specification<Payment> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (method != null) {
                predicates.add(cb.equal(root.get("paymentMethod"), method));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        
        return paymentRepository.findAll(spec, pageable)
                .map(paymentMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public PaymentResponse getAdminPayment(UUID paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        return paymentMapper.toResponse(payment);
    }

    @Transactional
    public PaymentResponse verifyBankTransfer(UUID paymentId, AdminVerifyBankTransferRequest request) {
        UUID adminId = getCurrentUserId();

        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));

        if (payment.getPaymentMethod() != PaymentMethod.BANK_TRANSFER) {
            throw new BadRequestException("Payment method is not BANK_TRANSFER");
        }

        if (payment.getStatus() != PaymentStatus.BANK_TRANSFER_SUBMITTED) {
            throw new BadRequestException("Payment must be BANK_TRANSFER_SUBMITTED");
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin user not found"));

        payment.setStatus(PaymentStatus.VERIFIED);
        payment.setVerifiedBy(admin);
        payment.setVerifiedAt(LocalDateTime.now());
        if (request.adminNote() != null) {
            payment.setAdminNote(request.adminNote());
        }

        Order order = payment.getOrder();
        order.setStatus(OrderStatus.CONFIRMED);
        
        orderRepository.save(order);
        payment = paymentRepository.save(payment);

        return paymentMapper.toResponse(payment);
    }

    @Transactional
    public PaymentResponse rejectBankTransfer(UUID paymentId, AdminRejectBankTransferRequest request) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));

        if (payment.getPaymentMethod() != PaymentMethod.BANK_TRANSFER) {
            throw new BadRequestException("Payment method is not BANK_TRANSFER");
        }

        if (payment.getStatus() != PaymentStatus.BANK_TRANSFER_SUBMITTED) {
            throw new BadRequestException("Payment must be BANK_TRANSFER_SUBMITTED");
        }

        payment.setStatus(PaymentStatus.REJECTED);
        payment.setRejectionReason(request.rejectionReason());

        payment = paymentRepository.save(payment);

        return paymentMapper.toResponse(payment);
    }

    @Transactional
    public OrderResponse updateOrderHandlingStatus(UUID orderId, AdminUpdateOrderHandlingStatusRequest request) {
        UUID adminId = getCurrentUserId();
        
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        OrderStatus newStatus = request.status();
        OrderStatus currentStatus = order.getStatus();

        if (!isValidStatusTransition(currentStatus, newStatus)) {
            throw new BadRequestException("Invalid status transition from " + currentStatus + " to " + newStatus);
        }

        order.setStatus(newStatus);
        
        if (newStatus == OrderStatus.CANCELLED) {
            order.setCancelledAt(LocalDateTime.now());
            
            for (OrderItem item : order.getItems()) {
                if (item.getVariant() != null) {
                    inventoryService.releaseReservedStock(
                        item.getVariant(), 
                        item.getQuantity(), 
                        "Reservation released for admin cancelled order " + order.getOrderNumber(), 
                        adminId
                    );
                }
            }
        }
        
        // Note: we could store adminNote on the order if we have such field, 
        // but Order entity doesn't have adminNote. I will just ignore it.

        order = orderRepository.save(order);

        // the mapper takes (order, items)
        return orderMapper.toResponse(order, order.getItems());
    }

    private boolean isValidStatusTransition(OrderStatus current, OrderStatus next) {
        if (current == OrderStatus.CONFIRMED && next == OrderStatus.PROCESSING) return true;
        if (current == OrderStatus.PROCESSING && next == OrderStatus.READY_FOR_PICKUP) return true;
        if (current == OrderStatus.READY_FOR_PICKUP && next == OrderStatus.COMPLETED) return true;
        
        // Cancellations
        if (current == OrderStatus.PENDING_BANK_TRANSFER && next == OrderStatus.CANCELLED) return true;
        if (current == OrderStatus.CONFIRMED && next == OrderStatus.CANCELLED) return true;
        if (current == OrderStatus.PROCESSING && next == OrderStatus.CANCELLED) return true;

        return false;
    }

    private UUID getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof CustomUserDetails userDetails) {
            return userDetails.getUserId();
        }
        throw new org.springframework.security.access.AccessDeniedException("User not authenticated properly");
    }
}
