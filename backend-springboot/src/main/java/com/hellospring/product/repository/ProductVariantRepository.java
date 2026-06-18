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
