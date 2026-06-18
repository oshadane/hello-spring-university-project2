package com.hellospring.chatbot.service;

import com.hellospring.product.dto.ProductResponse;
import com.hellospring.product.dto.ProductVariantResponse;
import com.hellospring.product.service.ProductService;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class ProductContextService {

    public static final String NO_PRODUCT_CONTEXT =
            "Exact product details are not available right now.";

    private static final Set<String> SEARCH_STOP_WORDS = Set.of(
            "and", "are", "available", "availability", "can", "color", "colors",
            "do", "for", "have", "hello", "hi", "how", "item", "items", "price",
            "product", "products", "show", "size", "sizes", "the", "what", "with",
            "you", "your");

    private static final Set<String> GENERAL_CATALOG_TERMS = Set.of(
            "catalog", "catalogue", "fashion", "item", "items", "product", "products");

    private final ProductService productService;
    private final int maxContextProducts;

    public ProductContextService(
            ProductService productService,
            @Value("${app.chatbot.max-context-products:5}") int maxContextProducts) {
        this.productService = productService;
        this.maxContextProducts = Math.max(1, maxContextProducts);
    }

    @Transactional(readOnly = true)
    public String buildProductContext(String userMessage) {
        if (!StringUtils.hasText(userMessage)) {
            return NO_PRODUCT_CONTEXT;
        }

        String normalizedMessage = userMessage.toLowerCase(Locale.ROOT);
        Map<UUID, ProductResponse> matches = new LinkedHashMap<>();
        for (String keyword : extractSearchKeywords(normalizedMessage)) {
            productService.getPublicProducts(
                            null,
                            keyword,
                            PageRequest.of(0, maxContextProducts))
                    .forEach(product -> matches.putIfAbsent(product.id(), product));
            if (matches.size() >= maxContextProducts) {
                break;
            }
        }

        if (matches.isEmpty() && containsGeneralCatalogTerm(normalizedMessage)) {
            productService.getPublicProducts(
                            null,
                            null,
                            PageRequest.of(0, maxContextProducts))
                    .forEach(product -> matches.putIfAbsent(product.id(), product));
        }

        if (matches.isEmpty()) {
            return NO_PRODUCT_CONTEXT;
        }

        StringBuilder context = new StringBuilder("Product context:");
        matches.values().stream()
                .limit(maxContextProducts)
                .forEach(product -> appendProduct(context, product));
        return context.toString();
    }

    private Set<String> extractSearchKeywords(String message) {
        Set<String> keywords = new LinkedHashSet<>();
        for (String token : message.split("[^a-z0-9-]+")) {
            if (token.length() < 3 || SEARCH_STOP_WORDS.contains(token)) {
                continue;
            }
            keywords.add(token);
            String singular = singularize(token);
            if (!singular.equals(token)) {
                keywords.add(singular);
            }
        }
        return keywords;
    }

    private String singularize(String token) {
        if (token.endsWith("ies") && token.length() > 3) {
            return token.substring(0, token.length() - 3) + "y";
        }
        if (token.endsWith("sses") && token.length() > 4) {
            return token.substring(0, token.length() - 2);
        }
        if (token.endsWith("s") && !token.endsWith("ss") && token.length() > 3) {
            return token.substring(0, token.length() - 1);
        }
        return token;
    }

    private boolean containsGeneralCatalogTerm(String message) {
        return GENERAL_CATALOG_TERMS.stream().anyMatch(term -> containsWord(message, term));
    }

    private boolean containsWord(String text, String word) {
        return List.of(text.split("[^a-z0-9-]+")).contains(word);
    }

    private void appendProduct(StringBuilder context, ProductResponse product) {
        context.append(System.lineSeparator())
                .append("- ")
                .append(product.name());
        if (product.basePrice() != null) {
            context.append(", base price: ").append(product.basePrice());
        }

        List<ProductVariantResponse> activeVariants = product.variants() == null
                ? List.of()
                : product.variants().stream()
                        .filter(variant -> Boolean.TRUE.equals(variant.isActive()))
                        .limit(3)
                        .toList();
        if (!activeVariants.isEmpty()) {
            context.append(", variants: ");
            for (int index = 0; index < activeVariants.size(); index++) {
                if (index > 0) {
                    context.append("; ");
                }
                appendVariant(context, activeVariants.get(index));
            }
        }
    }

    private void appendVariant(StringBuilder context, ProductVariantResponse variant) {
        context.append("SKU ").append(variant.sku());
        if (StringUtils.hasText(variant.size())) {
            context.append(", size ").append(variant.size());
        }
        if (StringUtils.hasText(variant.color())) {
            context.append(", color ").append(variant.color());
        }
        if (variant.price() != null) {
            context.append(", price ").append(variant.price());
        }
        context.append(", ")
                .append(variant.availableQuantity() != null && variant.availableQuantity() > 0
                        ? "in stock"
                        : "out of stock");
    }
}
