package com.hellospring.product.service;

import com.hellospring.common.exception.ConflictException;
import com.hellospring.common.exception.ResourceNotFoundException;
import com.hellospring.product.dto.CategoryRequest;
import com.hellospring.product.dto.CategoryResponse;
import com.hellospring.product.dto.CreateProductRequest;
import com.hellospring.product.dto.ProductResponse;
import com.hellospring.product.dto.ProductVariantRequest;
import com.hellospring.product.dto.UpdateProductRequest;
import com.hellospring.product.entity.Category;
import com.hellospring.product.entity.Product;
import com.hellospring.product.entity.ProductStatus;
import com.hellospring.product.entity.ProductVariant;
import com.hellospring.product.mapper.ProductMapper;
import com.hellospring.product.repository.CategoryRepository;
import com.hellospring.product.repository.ProductImageRepository;
import com.hellospring.product.repository.ProductRepository;
import com.hellospring.product.repository.ProductVariantRepository;
import jakarta.validation.Valid;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
@Validated
public class ProductService {

    private static final String CATEGORY_NOT_FOUND_MESSAGE = "Category not found";
    private static final String PRODUCT_NOT_FOUND_MESSAGE = "Product not found";
    private static final String CATEGORY_ALREADY_EXISTS_MESSAGE = "Category name already exists";
    private static final String SKU_ALREADY_EXISTS_MESSAGE = "SKU already exists";

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final ProductImageRepository productImageRepository;
    private final ProductMapper productMapper;

    @Transactional
    public CategoryResponse createCategory(@Valid CategoryRequest request) {
        String categoryName = request.name().trim();
        if (categoryRepository.existsByNameIgnoreCase(categoryName)) {
            throw new ConflictException(CATEGORY_ALREADY_EXISTS_MESSAGE);
        }

        Category category = Category.builder()
                .name(categoryName)
                .description(request.description())
                .isActive(Boolean.TRUE)
                .build();

        return productMapper.toCategoryResponse(categoryRepository.saveAndFlush(category));
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> getActiveCategories() {
        return categoryRepository.findByIsActiveTrue().stream()
                .map(productMapper::toCategoryResponse)
                .toList();
    }

    @Transactional
    public ProductResponse createProduct(@Valid CreateProductRequest request) {
        Category category = findCategory(request.categoryId());
        validateUniqueSkus(request.variants());

        Product product = productMapper.toProductEntity(request, category);
        return productMapper.toProductResponse(productRepository.saveAndFlush(product));
    }

    @Transactional(readOnly = true)
    public Page<ProductResponse> getPublicProducts(UUID categoryId, String keyword, Pageable pageable) {
        String normalizedKeyword = StringUtils.hasText(keyword) ? keyword.trim() : null;
        Page<Product> products;

        if (categoryId != null && normalizedKeyword != null) {
            products = productRepository.findByCategoryIdAndStatusAndIsActiveTrueAndNameContainingIgnoreCase(
                    categoryId, ProductStatus.ACTIVE, normalizedKeyword, pageable);
        } else if (categoryId != null) {
            products = productRepository.findByCategoryIdAndStatusAndIsActiveTrue(
                    categoryId, ProductStatus.ACTIVE, pageable);
        } else if (normalizedKeyword != null) {
            products = productRepository.findByStatusAndIsActiveTrueAndNameContainingIgnoreCase(
                    ProductStatus.ACTIVE, normalizedKeyword, pageable);
        } else {
            products = productRepository.findByStatusAndIsActiveTrue(ProductStatus.ACTIVE, pageable);
        }

        return products.map(productMapper::toProductResponse);
    }

    @Transactional(readOnly = true)
    public Page<ProductResponse> getAdminProducts(
            UUID categoryId,
            ProductStatus status,
            String keyword,
            Pageable pageable) {
        String normalizedKeyword = StringUtils.hasText(keyword) ? keyword.trim() : null;
        Page<Product> products;

        if (categoryId != null && status != null && normalizedKeyword != null) {
            products = productRepository.findByCategoryIdAndStatusAndNameContainingIgnoreCase(
                    categoryId, status, normalizedKeyword, pageable);
        } else if (categoryId != null && status != null) {
            products = productRepository.findByCategoryIdAndStatus(categoryId, status, pageable);
        } else if (categoryId != null && normalizedKeyword != null) {
            products = productRepository.findByCategoryIdAndNameContainingIgnoreCase(
                    categoryId, normalizedKeyword, pageable);
        } else if (status != null && normalizedKeyword != null) {
            products = productRepository.findByStatusAndNameContainingIgnoreCase(status, normalizedKeyword, pageable);
        } else if (categoryId != null) {
            products = productRepository.findByCategoryId(categoryId, pageable);
        } else if (status != null) {
            products = productRepository.findByStatus(status, pageable);
        } else if (normalizedKeyword != null) {
            products = productRepository.findByNameContainingIgnoreCase(normalizedKeyword, pageable);
        } else {
            products = productRepository.findAll(pageable);
        }

        return products.map(productMapper::toProductResponse);
    }

    @Transactional(readOnly = true)
    public ProductResponse getProductById(UUID productId) {
        Product product = findProduct(productId);
        if (!isPubliclyVisible(product)) {
            throw new ResourceNotFoundException(PRODUCT_NOT_FOUND_MESSAGE);
        }

        return productMapper.toProductResponse(product);
    }

    @Transactional(readOnly = true)
    public ProductResponse getProductBySku(String sku) {
        ProductVariant variant = productVariantRepository.findBySkuAndIsActiveTrue(sku.trim())
                .orElseThrow(() -> new ResourceNotFoundException(PRODUCT_NOT_FOUND_MESSAGE));

        Product product = variant.getProduct();
        if (!isPubliclyVisible(product)) {
            throw new ResourceNotFoundException(PRODUCT_NOT_FOUND_MESSAGE);
        }

        return productMapper.toProductResponse(product);
    }

    @Transactional
    public ProductResponse updateProduct(UUID productId, @Valid UpdateProductRequest request) {
        Product product = findProduct(productId);

        if (request.categoryId() != null) {
            product.setCategory(findCategory(request.categoryId()));
        }
        if (StringUtils.hasText(request.name())) {
            product.setName(request.name().trim());
        }
        if (request.description() != null) {
            product.setDescription(request.description());
        }
        if (request.basePrice() != null) {
            product.setBasePrice(request.basePrice());
        }
        if (request.material() != null) {
            product.setMaterial(request.material());
        }
        if (request.fitType() != null) {
            product.setFitType(request.fitType());
        }
        if (request.targetGender() != null) {
            product.setTargetGender(request.targetGender());
        }
        if (request.careInstructions() != null) {
            product.setCareInstructions(request.careInstructions());
        }
        if (request.status() != null) {
            product.setStatus(request.status());
        }
        if (request.isActive() != null) {
            product.setIsActive(request.isActive());
        }

        return productMapper.toProductResponse(productRepository.saveAndFlush(product));
    }

    @Transactional
    public void deactivateProduct(UUID productId) {
        Product product = findProduct(productId);
        product.setStatus(ProductStatus.DEACTIVATED);
        product.setIsActive(Boolean.FALSE);
        product.getVariants().forEach(variant -> variant.setIsActive(Boolean.FALSE));
        productRepository.save(product);
    }

    @Transactional
    public ProductResponse reactivateProduct(UUID productId) {
        Product product = findProduct(productId);
        product.setStatus(ProductStatus.ACTIVE);
        product.setIsActive(Boolean.TRUE);
        product.getVariants().forEach(variant -> variant.setIsActive(Boolean.TRUE));

        return productMapper.toProductResponse(productRepository.saveAndFlush(product));
    }

    private Category findCategory(UUID categoryId) {
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException(CATEGORY_NOT_FOUND_MESSAGE));
    }

    private Product findProduct(UUID productId) {
        return productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException(PRODUCT_NOT_FOUND_MESSAGE));
    }

    private boolean isPubliclyVisible(Product product) {
        return Boolean.TRUE.equals(product.getIsActive()) && product.getStatus() == ProductStatus.ACTIVE;
    }

    private void validateUniqueSkus(List<ProductVariantRequest> variants) {
        if (variants == null || variants.isEmpty()) {
            return;
        }

        Set<String> requestSkus = new HashSet<>();
        for (ProductVariantRequest variant : variants) {
            String sku = variant.sku().trim();
            if (!requestSkus.add(sku) || productVariantRepository.existsBySku(sku)) {
                throw new ConflictException(SKU_ALREADY_EXISTS_MESSAGE + ": " + sku);
            }
        }
    }
}
