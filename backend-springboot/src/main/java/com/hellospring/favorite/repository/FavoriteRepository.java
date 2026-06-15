package com.hellospring.favorite.repository;

import com.hellospring.favorite.entity.Favorite;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FavoriteRepository extends JpaRepository<Favorite, UUID> {

    boolean existsByCustomerIdAndVariantId(UUID customerId, UUID variantId);

    Optional<Favorite> findByCustomerIdAndVariantId(UUID customerId, UUID variantId);

    Page<Favorite> findByCustomerId(UUID customerId, Pageable pageable);

    void deleteByCustomerIdAndVariantId(UUID customerId, UUID variantId);
}
