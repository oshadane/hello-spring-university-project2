package com.hellospring.product.repository;

import com.hellospring.product.entity.Product;
import com.hellospring.product.entity.ProductStatus;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, UUID> {

    long countByStatus(ProductStatus status);

    long countByStatusAndIsActiveTrue(ProductStatus status);

    Page<Product> findByIsActiveTrue(Pageable pageable);

    Page<Product> findByStatus(ProductStatus status, Pageable pageable);

    Page<Product> findByNameContainingIgnoreCase(String name, Pageable pageable);

    Page<Product> findByCategoryId(UUID categoryId, Pageable pageable);

    Page<Product> findByCategoryIdAndStatus(UUID categoryId, ProductStatus status, Pageable pageable);

    Page<Product> findByStatusAndNameContainingIgnoreCase(ProductStatus status, String name, Pageable pageable);

    Page<Product> findByCategoryIdAndNameContainingIgnoreCase(UUID categoryId, String name, Pageable pageable);

    Page<Product> findByCategoryIdAndStatusAndNameContainingIgnoreCase(
            UUID categoryId,
            ProductStatus status,
            String name,
            Pageable pageable);

    Page<Product> findByStatusAndIsActiveTrue(ProductStatus status, Pageable pageable);

    Page<Product> findByCategoryIdAndIsActiveTrue(UUID categoryId, Pageable pageable);

    Page<Product> findByCategoryIdAndStatusAndIsActiveTrue(
            UUID categoryId,
            ProductStatus status,
            Pageable pageable);

    Page<Product> findByStatusAndIsActiveTrueAndNameContainingIgnoreCase(
            ProductStatus status,
            String name,
            Pageable pageable);

    Page<Product> findByCategoryIdAndStatusAndIsActiveTrueAndNameContainingIgnoreCase(
            UUID categoryId,
            ProductStatus status,
            String name,
            Pageable pageable);
}
