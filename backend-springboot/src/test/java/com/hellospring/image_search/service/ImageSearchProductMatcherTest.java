package com.hellospring.image_search.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hellospring.image_search.dto.ImageSearchProductResult;
import com.hellospring.image_search.dto.PythonImageSearchMatch;
import com.hellospring.image_search.dto.PythonImageSearchResponse;
import com.hellospring.product.entity.Category;
import com.hellospring.product.entity.Product;
import com.hellospring.product.entity.ProductImage;
import com.hellospring.product.entity.ProductStatus;
import com.hellospring.product.entity.ProductVariant;
import com.hellospring.product.repository.ProductImageRepository;
import com.hellospring.product.repository.ProductVariantRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Pageable;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class ImageSearchProductMatcherTest {

    @Mock
    private ProductVariantRepository productVariantRepository;

    @Mock
    private ProductImageRepository productImageRepository;

    private ImageSearchProductMatcher matcher;

    @BeforeEach
    void setUp() {
        matcher = new ImageSearchProductMatcher(productVariantRepository, productImageRepository);
        ReflectionTestUtils.setField(matcher, "maxResults", 10);
    }

    @Test
    void mapsOnlyRepositoryApprovedActiveVariantDataToPublicResult() {
        ProductVariant variant = variant();
        ProductImage primaryImage = ProductImage.builder()
                .imageUrl("https://images.example/primary.jpg")
                .isPrimary(true)
                .sortOrder(1)
                .build();
        when(productVariantRepository.searchActiveVariantsByTerm(
                eq(ProductStatus.ACTIVE), eq("dress"), any(Pageable.class)))
                .thenReturn(List.of(variant));
        when(productImageRepository.findByProductIdOrderBySortOrderAsc(variant.getProduct().getId()))
                .thenReturn(List.of(primaryImage));

        List<ImageSearchProductResult> results = matcher.findMatchingProducts(new PythonImageSearchResponse(
                "Dress",
                new BigDecimal("0.9000"),
                List.of(new PythonImageSearchMatch("dress", new BigDecimal("0.9000")))));

        assertThat(results).hasSize(1);
        assertThat(results.get(0).productName()).isEqualTo("Spring Dress");
        assertThat(results.get(0).categoryName()).isEqualTo("Dress");
        assertThat(results.get(0).availableQuantity()).isEqualTo(4);
        assertThat(results.get(0).imageUrl()).isEqualTo("https://images.example/primary.jpg");
        assertThat(results.get(0).matchReason()).isEqualTo("Matched predicted label: Dress");
        verify(productVariantRepository).searchActiveVariantsByTerm(
                eq(ProductStatus.ACTIVE), eq("dress"), any(Pageable.class));
    }

    private ProductVariant variant() {
        Product product = Product.builder()
                .id(UUID.randomUUID())
                .category(Category.builder().id(UUID.randomUUID()).name("Dress").isActive(true).build())
                .name("Spring Dress")
                .description("Floral dress")
                .status(ProductStatus.ACTIVE)
                .isActive(true)
                .build();
        return ProductVariant.builder()
                .id(UUID.randomUUID())
                .product(product)
                .sku("HS-DRS-001")
                .size("M")
                .color("Blue")
                .price(new BigDecimal("49.99"))
                .availableQuantity(4)
                .isActive(true)
                .build();
    }
}
