package com.hellospring.favorite.mapper;

import com.hellospring.favorite.dto.FavoriteResponse;
import com.hellospring.favorite.entity.Favorite;
import com.hellospring.product.entity.Product;
import com.hellospring.product.entity.ProductImage;
import com.hellospring.product.entity.ProductVariant;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import org.springframework.stereotype.Component;

@Component
public class FavoriteMapper {

    private static final Comparator<ProductImage> IMAGE_ORDER =
            Comparator.comparing(ProductImage::getSortOrder, Comparator.nullsLast(Comparator.naturalOrder()));

    public FavoriteResponse toResponse(Favorite favorite) {
        ProductVariant variant = favorite.getVariant();
        Product product = variant != null ? variant.getProduct() : null;

        return new FavoriteResponse(
                favorite.getId(),
                favorite.getCustomer() != null ? favorite.getCustomer().getId() : null,
                variant != null ? variant.getId() : null,
                product != null ? product.getId() : null,
                product != null ? product.getName() : null,
                variant != null ? variant.getSku() : null,
                variant != null ? variant.getSize() : null,
                variant != null ? variant.getColor() : null,
                variant != null ? variant.getPrice() : null,
                variant != null ? variant.getAvailableQuantity() : null,
                findImageUrl(product),
                favorite.getSource(),
                favorite.getCreatedAt());
    }

    private String findImageUrl(Product product) {
        if (product == null || product.getImages() == null) {
            return null;
        }

        List<ProductImage> images = product.getImages().stream()
                .filter(Objects::nonNull)
                .toList();

        return images.stream()
                .filter(image -> Boolean.TRUE.equals(image.getIsPrimary()))
                .min(IMAGE_ORDER)
                .or(() -> images.stream().min(IMAGE_ORDER))
                .map(ProductImage::getImageUrl)
                .orElse(null);
    }
}
