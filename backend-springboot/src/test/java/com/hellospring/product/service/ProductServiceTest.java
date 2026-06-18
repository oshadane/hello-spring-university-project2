package com.hellospring.product.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hellospring.common.exception.ConflictException;
import com.hellospring.common.exception.ResourceNotFoundException;
import com.hellospring.product.dto.CreateProductRequest;
import com.hellospring.product.dto.ProductImageRequest;
import com.hellospring.product.dto.ProductResponse;
import com.hellospring.product.dto.ProductVariantRequest;
import com.hellospring.product.entity.Category;
import com.hellospring.product.entity.Product;
import com.hellospring.product.entity.ProductStatus;
import com.hellospring.product.entity.ProductVariant;
import com.hellospring.product.mapper.ProductMapper;
import com.hellospring.product.repository.CategoryRepository;
import com.hellospring.product.repository.ProductImageRepository;
import com.hellospring.product.repository.ProductRepository;
import com.hellospring.product.repository.ProductVariantRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private ProductVariantRepository productVariantRepository;

    @Mock
    private ProductImageRepository productImageRepository;

    private ProductService productService;

    @BeforeEach
    void setUp() {
        productService = new ProductService(
                categoryRepository,
                productRepository,
                productVariantRepository,
                productImageRepository,
                new ProductMapper());
    }

    @Test
    void createProductSetsRelationshipsAndDefaults() {
        UUID categoryId = UUID.randomUUID();
        Category category = Category.builder().id(categoryId).name("Dresses").isActive(true).build();
        CreateProductRequest request = new CreateProductRequest(
                categoryId,
                "Floral Summer Dress",
                "Lightweight floral dress",
                new BigDecimal("4500.00"),
                "Cotton",
                null,
                "Women",
                null,
                null,
                List.of(new ProductVariantRequest(
                        " HS-DRS-0001-S-RED ",
                        "S",
                        "Red",
                        new BigDecimal("4500.00"),
                        null,
                        null)),
                List.of(new ProductImageRequest("https://example.com/dress.jpg", "Floral dress", null, null)));

        when(categoryRepository.findById(categoryId)).thenReturn(Optional.of(category));
        when(productRepository.saveAndFlush(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ProductResponse response = productService.createProduct(request);

        ArgumentCaptor<Product> productCaptor = ArgumentCaptor.forClass(Product.class);
        verify(productRepository).saveAndFlush(productCaptor.capture());
        Product savedProduct = productCaptor.getValue();

        assertThat(savedProduct.getStatus()).isEqualTo(ProductStatus.ACTIVE);
        assertThat(savedProduct.getVariants()).singleElement().satisfies(variant -> {
            assertThat(variant.getProduct()).isSameAs(savedProduct);
            assertThat(variant.getSku()).isEqualTo("HS-DRS-0001-S-RED");
            assertThat(variant.getAvailableQuantity()).isZero();
            assertThat(variant.getDamagedQuantity()).isZero();
            assertThat(variant.getReservedQuantity()).isZero();
            assertThat(variant.getLowStockThreshold()).isEqualTo(2);
        });
        assertThat(savedProduct.getImages()).singleElement().satisfies(image -> {
            assertThat(image.getProduct()).isSameAs(savedProduct);
            assertThat(image.getSortOrder()).isZero();
            assertThat(image.getIsPrimary()).isFalse();
        });
        assertThat(response.status()).isEqualTo(ProductStatus.ACTIVE);
    }

    @Test
    void createProductRejectsDuplicateSkuInsideRequest() {
        UUID categoryId = UUID.randomUUID();
        Category category = Category.builder().id(categoryId).name("Dresses").isActive(true).build();
        ProductVariantRequest variant = new ProductVariantRequest(
                "HS-DUPLICATE",
                null,
                null,
                BigDecimal.ONE,
                0,
                2);
        CreateProductRequest request = new CreateProductRequest(
                categoryId,
                "Dress",
                null,
                BigDecimal.ONE,
                null,
                null,
                null,
                null,
                ProductStatus.ACTIVE,
                List.of(variant, variant),
                null);

        when(categoryRepository.findById(categoryId)).thenReturn(Optional.of(category));

        assertThatThrownBy(() -> productService.createProduct(request))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("HS-DUPLICATE");
    }

    @Test
    void publicLookupRejectsDraftProduct() {
        UUID productId = UUID.randomUUID();
        Product product = Product.builder()
                .id(productId)
                .name("Draft dress")
                .basePrice(BigDecimal.ONE)
                .status(ProductStatus.DRAFT)
                .isActive(true)
                .build();

        when(productRepository.findById(productId)).thenReturn(Optional.of(product));

        assertThatThrownBy(() -> productService.getProductById(productId))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void getPublicProductsNormalizesKeywordAndUsesPublicSearch() {
        PageRequest pageable = PageRequest.of(0, 10);
        when(productRepository.findByStatusAndIsActiveTrueAndNameContainingIgnoreCase(
                ProductStatus.ACTIVE, "floral", pageable))
                .thenReturn(new PageImpl<>(List.of()));

        Page<ProductResponse> result = productService.getPublicProducts(null, " floral ", pageable);

        assertThat(result).isEmpty();
        verify(productRepository).findByStatusAndIsActiveTrueAndNameContainingIgnoreCase(
                ProductStatus.ACTIVE, "floral", pageable);
    }

    @Test
    void getAdminProductsCanFilterDeactivatedProducts() {
        PageRequest pageable = PageRequest.of(0, 10);
        Product product = Product.builder()
                .id(UUID.randomUUID())
                .name("Archived dress")
                .basePrice(BigDecimal.ONE)
                .status(ProductStatus.DEACTIVATED)
                .isActive(false)
                .build();
        when(productRepository.findByStatus(ProductStatus.DEACTIVATED, pageable))
                .thenReturn(new PageImpl<>(List.of(product)));

        Page<ProductResponse> result =
                productService.getAdminProducts(null, ProductStatus.DEACTIVATED, null, pageable);

        assertThat(result).hasSize(1);
        assertThat(result.getContent().get(0).status()).isEqualTo(ProductStatus.DEACTIVATED);
        verify(productRepository).findByStatus(ProductStatus.DEACTIVATED, pageable);
    }

    @Test
    void deactivateProductSoftDeletesProductAndVariants() {
        UUID productId = UUID.randomUUID();
        ProductVariant variant = ProductVariant.builder().isActive(true).build();
        Product product = Product.builder()
                .id(productId)
                .name("Dress")
                .basePrice(BigDecimal.ONE)
                .status(ProductStatus.ACTIVE)
                .isActive(true)
                .variants(List.of(variant))
                .build();

        when(productRepository.findById(productId)).thenReturn(Optional.of(product));

        productService.deactivateProduct(productId);

        assertThat(product.getStatus()).isEqualTo(ProductStatus.DEACTIVATED);
        assertThat(product.getIsActive()).isFalse();
        assertThat(variant.getIsActive()).isFalse();
        verify(productRepository).save(product);
    }

    @Test
    void reactivateProductRestoresProductAndVariants() {
        UUID productId = UUID.randomUUID();
        ProductVariant variant = ProductVariant.builder().isActive(false).build();
        Product product = Product.builder()
                .id(productId)
                .name("Dress")
                .basePrice(BigDecimal.ONE)
                .status(ProductStatus.DEACTIVATED)
                .isActive(false)
                .variants(List.of(variant))
                .build();

        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(productRepository.saveAndFlush(product)).thenReturn(product);

        ProductResponse response = productService.reactivateProduct(productId);

        assertThat(response.status()).isEqualTo(ProductStatus.ACTIVE);
        assertThat(product.getStatus()).isEqualTo(ProductStatus.ACTIVE);
        assertThat(product.getIsActive()).isTrue();
        assertThat(variant.getIsActive()).isTrue();
    }
}
