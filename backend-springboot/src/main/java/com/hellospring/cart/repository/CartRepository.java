package com.hellospring.cart.repository;

import com.hellospring.cart.entity.Cart;
import com.hellospring.cart.entity.CartStatus;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CartRepository extends JpaRepository<Cart, UUID> {
    Optional<Cart> findByCustomerIdAndStatus(UUID customerId, CartStatus status);
    boolean existsByCustomerIdAndStatus(UUID customerId, CartStatus status);
    Optional<Cart> findByIdAndCustomerId(UUID cartId, UUID customerId);
}
