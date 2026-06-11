package com.hellospring.product.repository;

import com.hellospring.product.entity.ProductVariant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, UUID> {

    Optional<ProductVariant> findBySku(String sku);

    Optional<ProductVariant> findBySkuAndIsActiveTrue(String sku);

    boolean existsBySku(String sku);

    List<ProductVariant> findByProductId(UUID productId);
}
