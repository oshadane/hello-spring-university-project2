package com.hellospring.cart.mapper;

import com.hellospring.cart.dto.CartItemResponse;
import com.hellospring.cart.dto.CartResponse;
import com.hellospring.cart.entity.Cart;
import com.hellospring.cart.entity.CartItem;
import com.hellospring.product.entity.Product;
import com.hellospring.product.entity.ProductImage;
import com.hellospring.product.entity.ProductVariant;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class CartMapper {

    public CartResponse toResponse(Cart cart, List<CartItem> items) {
        if (cart == null) {
            return null;
        }

        List<CartItemResponse> itemResponses = items != null 
                ? items.stream().map(this::toItemResponse).toList() 
                : List.of();

        int totalItems = itemResponses.stream()
                .mapToInt(CartItemResponse::quantity)
                .sum();

        BigDecimal subtotal = itemResponses.stream()
                .map(CartItemResponse::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new CartResponse(
                cart.getId(),
                cart.getCustomer() != null ? cart.getCustomer().getId() : null,
                cart.getStatus(),
                itemResponses,
                totalItems,
                subtotal,
                cart.getCreatedAt(),
                cart.getUpdatedAt()
        );
    }

    public CartItemResponse toItemResponse(CartItem item) {
        if (item == null) {
            return null;
        }

        ProductVariant variant = item.getVariant();
        Product product = variant != null ? variant.getProduct() : null;

        String categoryName = (product != null && product.getCategory() != null) 
                ? product.getCategory().getName() 
                : null;
                
        String imageUrl = null;
        if (product != null && product.getImages() != null) {
            imageUrl = product.getImages().stream()
                    .filter(img -> Boolean.TRUE.equals(img.getIsPrimary()))
                    .map(ProductImage::getImageUrl)
                    .findFirst()
                    .orElseGet(() -> product.getImages().isEmpty() 
                            ? null 
                            : product.getImages().get(0).getImageUrl());
        }

        BigDecimal unitPrice = item.getUnitPriceSnapshot();
        BigDecimal lineTotal = unitPrice != null && item.getQuantity() != null
                ? unitPrice.multiply(BigDecimal.valueOf(item.getQuantity()))
                : BigDecimal.ZERO;

        Integer availableQuantity = variant != null ? variant.getAvailableQuantity() : 0;
        Boolean inStock = availableQuantity != null && availableQuantity > 0;

        return new CartItemResponse(
                item.getId(),
                variant != null ? variant.getId() : null,
                product != null ? product.getId() : null,
                product != null ? product.getName() : null,
                categoryName,
                variant != null ? variant.getSku() : null,
                variant != null ? variant.getSize() : null,
                variant != null ? variant.getColor() : null,
                item.getQuantity(),
                unitPrice,
                lineTotal,
                imageUrl,
                availableQuantity,
                inStock,
                item.getCreatedAt(),
                item.getUpdatedAt()
        );
    }
}
