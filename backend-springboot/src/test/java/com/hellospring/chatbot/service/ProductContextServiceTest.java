package com.hellospring.chatbot.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.when;

import com.hellospring.product.dto.ProductResponse;
import com.hellospring.product.dto.ProductVariantResponse;
import com.hellospring.product.entity.ProductStatus;
import com.hellospring.product.service.ProductService;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

@ExtendWith(MockitoExtension.class)
class ProductContextServiceTest {

    @Mock
    private ProductService productService;

    private ProductContextService productContextService;

    @BeforeEach
    void setUp() {
        productContextService = new ProductContextService(productService, 3);
    }

    @Test
    void generalCatalogQuestionReturnsSmallPublicSafeContext() {
        when(productService.getPublicProducts(isNull(), isNull(), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(product())));

        String context = productContextService.buildProductContext("Show me your products");

        assertThat(context)
                .contains("Floral Dress")
                .contains("SKU HS-DRS-001")
                .contains("size M")
                .contains("color Red")
                .contains("in stock")
                .doesNotContain("damaged");
    }

    @Test
    void missingMatchesReturnSafeUnavailableMessage() {
        when(productService.getPublicProducts(isNull(), any(String.class), any(Pageable.class)))
                .thenReturn(Page.empty());

        assertThat(productContextService.buildProductContext("Do you have red dresses?"))
                .isEqualTo(ProductContextService.NO_PRODUCT_CONTEXT);
    }

    private ProductResponse product() {
        ProductVariantResponse variant = new ProductVariantResponse(
                UUID.randomUUID(),
                "HS-DRS-001",
                "M",
                "Red",
                new BigDecimal("4500.00"),
                3,
                0,
                0,
                2,
                true,
                null,
                null);
        return new ProductResponse(
                UUID.randomUUID(),
                null,
                "Floral Dress",
                null,
                new BigDecimal("4500.00"),
                null,
                null,
                null,
                null,
                ProductStatus.ACTIVE,
                true,
                List.of(variant),
                List.of(),
                null,
                null);
    }
}
