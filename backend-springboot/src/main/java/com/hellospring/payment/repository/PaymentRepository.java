package com.hellospring.payment.repository;

import com.hellospring.payment.entity.Payment;
import com.hellospring.payment.entity.PaymentMethod;
import com.hellospring.payment.entity.PaymentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, UUID>, JpaSpecificationExecutor<Payment> {
    
    Optional<Payment> findByOrderId(UUID orderId);
    
    List<Payment> findByOrderIdIn(Collection<UUID> orderIds);
    
    Page<Payment> findByCustomerId(UUID customerId, Pageable pageable);
    
    Optional<Payment> findByIdAndCustomerId(UUID id, UUID customerId);
    
    Page<Payment> findByStatus(PaymentStatus status, Pageable pageable);
    
    Page<Payment> findByPaymentMethod(PaymentMethod paymentMethod, Pageable pageable);
    
    boolean existsByOrderId(UUID orderId);
}
