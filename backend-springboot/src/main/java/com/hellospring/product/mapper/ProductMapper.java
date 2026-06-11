package com.hellospring.product.mapper;

import com.hellospring.product.dto.CategoryResponse;
import com.hellospring.product.dto.CreateProductRequest;
import com.hellospring.product.dto.ProductImageRequest;
import com.hellospring.product.dto.ProductImageResponse;
import com.hellospring.product.dto.ProductResponse;
import com.hellospring.product.dto.ProductVariantRequest;
import com.hellospring.product.dto.ProductVariantResponse;
import com.hellospring.product.entity.Category;
import com.hellospring.product.entity.Product;
import com.hellospring.product.entity.ProductImage;
import com.hellospring.product.entity.ProductStatus;
import com.hellospring.product.entity.ProductVariant;
import java.util.Comparator;
import org.springframework.stereotype.Component;

@Component
public class ProductMapper {

    public CategoryResponse toCategoryResponse(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getDescription(),
                category.getIsActive(),
                category.getCreatedAt(),
                category.getUpdatedAt());
    }

    public ProductVariant toVariantEntity(ProductVariantRequest request) {
        return ProductVariant.builder()
                .sku(request.sku().trim())
                .size(request.size())
                .color(request.color())
                .price(request.price())
                .availableQuantity(request.availableQuantity() != null ? request.availableQuantity() : 0)
                .damagedQuantity(0)
                .reservedQuantity(0)
                .lowStockThreshold(request.lowStockThreshold() != null ? request.lowStockThreshold() : 2)
                .isActive(Boolean.TRUE)
                .build();
    }

    public ProductVariantResponse toVariantResponse(ProductVariant variant) {
        return new ProductVariantResponse(
                variant.getId(),
                variant.getSku(),
                variant.getSize(),
                variant.getColor(),
                variant.getPrice(),
                variant.getAvailableQuantity(),
                variant.getDamagedQuantity(),
                variant.getReservedQuantity(),
                variant.getLowStockThreshold(),
                variant.getIsActive(),
                variant.getCreatedAt(),
                variant.getUpdatedAt());
    }

    public ProductImage toImageEntity(ProductImageRequest request) {
        return ProductImage.builder()
                .imageUrl(request.imageUrl())
                .altText(request.altText())
                .sortOrder(request.sortOrder() != null ? request.sortOrder() : 0)
                .isPrimary(request.isPrimary() != null ? request.isPrimary() : Boolean.FALSE)
                .build();
    }

    public ProductImageResponse toImageResponse(ProductImage image) {
        return new ProductImageResponse(
                image.getId(),
                image.getImageUrl(),
                image.getAltText(),
                image.getSortOrder(),
                image.getIsPrimary(),
                image.getCreatedAt());
    }

    public Product toProductEntity(CreateProductRequest request, Category category) {
        Product product = Product.builder()
                .category(category)
                .name(request.name())
                .description(request.description())
                .basePrice(request.basePrice())
                .material(request.material())
                .fitType(request.fitType())
                .targetGender(request.targetGender())
                .careInstructions(request.careInstructions())
                .status(request.status() != null ? request.status() : ProductStatus.ACTIVE)
                .isActive(Boolean.TRUE)
                .build();

        if (request.variants() != null) {
            request.variants().stream()
                    .map(this::toVariantEntity)
                    .forEach(variant -> {
                        variant.setProduct(product);
                        product.getVariants().add(variant);
                    });
        }

        if (request.images() != null) {
            request.images().stream()
                    .map(this::toImageEntity)
                    .forEach(image -> {
                        image.setProduct(product);
                        product.getImages().add(image);
                    });
        }

        return product;
    }

    public ProductResponse toProductResponse(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getCategory() != null ? toCategoryResponse(product.getCategory()) : null,
                product.getName(),
                product.getDescription(),
                product.getBasePrice(),
                product.getMaterial(),
                product.getFitType(),
                product.getTargetGender(),
                product.getCareInstructions(),
                product.getStatus(),
                product.getIsActive(),
                product.getVariants().stream().map(this::toVariantResponse).toList(),
                product.getImages().stream()
                        .sorted(Comparator.comparing(ProductImage::getSortOrder))
                        .map(this::toImageResponse)
                        .toList(),
                product.getCreatedAt(),
                product.getUpdatedAt());
    }
}
