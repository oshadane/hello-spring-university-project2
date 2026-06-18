package com.hellospring.product.repository;

import com.hellospring.product.entity.ProductStatus;
import com.hellospring.product.entity.ProductVariant;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, UUID> {

    long countByIsActiveTrue();

    @Query("select coalesce(sum(variant.availableQuantity), 0) from ProductVariant variant")
    Long sumAvailableQuantity();

    @Query("select coalesce(sum(variant.damagedQuantity), 0) from ProductVariant variant")
    Long sumDamagedQuantity();

    @Query("""
            select count(variant)
            from ProductVariant variant
            join variant.product product
            where variant.isActive = true
              and product.isActive = true
              and product.status = :status
              and variant.availableQuantity <= :threshold
            """)
    long countLowStockActiveVariants(
            @Param("threshold") Integer threshold,
            @Param("status") ProductStatus status);

    @Query("""
            select count(variant)
            from ProductVariant variant
            join variant.product product
            where variant.isActive = true
              and product.isActive = true
              and product.status = :status
              and variant.availableQuantity = 0
            """)
    long countOutOfStockActiveVariants(@Param("status") ProductStatus status);

    @Query("""
            select variant
            from ProductVariant variant
            join fetch variant.product product
            where variant.isActive = true
              and product.isActive = true
              and product.status = :status
              and variant.availableQuantity <= :threshold
            order by variant.availableQuantity asc, product.name asc, variant.sku asc
            """)
    List<ProductVariant> findLowStockActiveVariants(
            @Param("status") ProductStatus status,
            @Param("threshold") Integer threshold,
            Pageable pageable);

    Optional<ProductVariant> findBySku(String sku);

    Optional<ProductVariant> findBySkuAndIsActiveTrue(String sku);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select variant from ProductVariant variant where variant.id = :id")
    Optional<ProductVariant> findByIdForUpdate(@Param("id") UUID id);

    boolean existsBySku(String sku);

    List<ProductVariant> findByProductId(UUID productId);

    @Query("""
            select variant
            from ProductVariant variant
            join fetch variant.product product
            left join fetch product.category category
            where variant.isActive = true
              and product.isActive = true
              and product.status = :status
              and (
                    lower(product.name) like lower(concat('%', :term, '%'))
                 or lower(coalesce(product.description, '')) like lower(concat('%', :term, '%'))
                 or lower(coalesce(category.name, '')) like lower(concat('%', :term, '%'))
                 or lower(coalesce(variant.color, '')) like lower(concat('%', :term, '%'))
                 or lower(variant.sku) like lower(concat('%', :term, '%'))
              )
            order by case
                when lower(coalesce(category.name, '')) = lower(:term) then 0
                when lower(product.name) = lower(:term) then 1
                else 2
            end, product.name, variant.sku
            """)
    List<ProductVariant> searchActiveVariantsByTerm(
            @Param("status") ProductStatus status,
            @Param("term") String term,
            Pageable pageable);
}
