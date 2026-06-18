package com.hellospring.image_search.service;

import com.hellospring.image_search.dto.ImageSearchProductResult;
import com.hellospring.image_search.dto.PythonImageSearchMatch;
import com.hellospring.image_search.dto.PythonImageSearchResponse;
import com.hellospring.product.entity.Product;
import com.hellospring.product.entity.ProductImage;
import com.hellospring.product.entity.ProductStatus;
import com.hellospring.product.entity.ProductVariant;
import com.hellospring.product.repository.ProductImageRepository;
import com.hellospring.product.repository.ProductVariantRepository;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ImageSearchProductMatcher {

    private final ProductVariantRepository productVariantRepository;
    private final ProductImageRepository productImageRepository;

    @Value("${app.image-search.max-results:10}")
    private int maxResults;

    @Transactional(readOnly = true)
    public List<ImageSearchProductResult> findMatchingProducts(PythonImageSearchResponse aiResponse) {
        int resultLimit = Math.max(1, Math.min(maxResults, 50));
        Map<String, String> terms = matchingTerms(aiResponse, resultLimit);
        List<ImageSearchProductResult> results = new ArrayList<>();
        Set<UUID> includedVariantIds = new LinkedHashSet<>();

        for (Map.Entry<String, String> term : terms.entrySet()) {
            if (results.size() >= resultLimit) {
                break;
            }
            int remaining = resultLimit - results.size();
            List<ProductVariant> variants = productVariantRepository.searchActiveVariantsByTerm(
                    ProductStatus.ACTIVE,
                    term.getKey(),
                    PageRequest.of(0, remaining));

            for (ProductVariant variant : variants) {
                if (includedVariantIds.add(variant.getId())) {
                    results.add(toResult(variant, term.getValue()));
                }
            }
        }
        return results;
    }

    private Map<String, String> matchingTerms(PythonImageSearchResponse aiResponse, int resultLimit) {
        Map<String, String> terms = new LinkedHashMap<>();
        addTerm(terms, aiResponse.predictedLabel(), "Matched predicted label");
        if (aiResponse.matches() != null) {
            aiResponse.matches().stream()
                    .filter(match -> match != null && match.label() != null && !match.label().isBlank())
                    .sorted(Comparator.comparing(
                                    PythonImageSearchMatch::confidence,
                                    Comparator.nullsLast(Comparator.reverseOrder())))
                    .limit(resultLimit)
                    .forEach(match -> addTerm(terms, match.label(), "Matched AI label"));
        }
        return terms;
    }

    private void addTerm(Map<String, String> terms, String label, String reason) {
        if (label == null || label.isBlank()) {
            return;
        }
        String normalizedLabel = label.strip().toLowerCase(Locale.ROOT);
        terms.putIfAbsent(normalizedLabel, reason + ": " + label.strip());
    }

    private ImageSearchProductResult toResult(ProductVariant variant, String matchReason) {
        Product product = variant.getProduct();
        return new ImageSearchProductResult(
                product.getId(),
                variant.getId(),
                product.getName(),
                product.getCategory() == null ? null : product.getCategory().getName(),
                variant.getSku(),
                variant.getSize(),
                variant.getColor(),
                variant.getPrice(),
                primaryOrFirstImage(product.getId()),
                variant.getAvailableQuantity(),
                matchReason);
    }

    private String primaryOrFirstImage(UUID productId) {
        List<ProductImage> images = productImageRepository.findByProductIdOrderBySortOrderAsc(productId);
        return images.stream()
                .filter(image -> Boolean.TRUE.equals(image.getIsPrimary()))
                .findFirst()
                .or(() -> images.stream().findFirst())
                .map(ProductImage::getImageUrl)
                .orElse(null);
    }
}
