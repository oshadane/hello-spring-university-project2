package com.hellospring.product.controller;

import com.hellospring.common.response.ApiResponse;
import com.hellospring.product.dto.CategoryRequest;
import com.hellospring.product.dto.CategoryResponse;
import com.hellospring.product.dto.CreateProductRequest;
import com.hellospring.product.dto.ProductResponse;
import com.hellospring.product.dto.UpdateProductRequest;
import com.hellospring.product.entity.ProductStatus;
import com.hellospring.product.service.ProductService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping("/products")
    public ResponseEntity<ApiResponse<Page<ProductResponse>>> getProducts(
            @RequestParam(required = false) UUID categoryId,
            @RequestParam(required = false) String keyword,
            Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(
                "Products retrieved successfully",
                productService.getPublicProducts(categoryId, keyword, pageable)));
    }

    @GetMapping("/products/{productId}")
    public ResponseEntity<ApiResponse<ProductResponse>> getProductById(@PathVariable UUID productId) {
        return ResponseEntity.ok(ApiResponse.success(
                "Product retrieved successfully",
                productService.getProductById(productId)));
    }

    @GetMapping("/products/sku/{sku}")
    public ResponseEntity<ApiResponse<ProductResponse>> getProductBySku(@PathVariable String sku) {
        return ResponseEntity.ok(ApiResponse.success(
                "Product retrieved successfully",
                productService.getProductBySku(sku)));
    }

    @PostMapping("/admin/products")
    @PreAuthorize("hasAnyRole('OWNER', 'STOCK_MANAGER')")
    public ResponseEntity<ApiResponse<ProductResponse>> createProduct(@Valid @RequestBody CreateProductRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Product created successfully", productService.createProduct(request)));
    }

    @GetMapping("/admin/products")
    @PreAuthorize("hasAnyRole('OWNER', 'STOCK_MANAGER')")
    public ResponseEntity<ApiResponse<Page<ProductResponse>>> getAdminProducts(
            @RequestParam(required = false) UUID categoryId,
            @RequestParam(required = false) ProductStatus status,
            @RequestParam(required = false) String keyword,
            Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(
                "Products retrieved successfully",
                productService.getAdminProducts(categoryId, status, keyword, pageable)));
    }

    @PutMapping("/admin/products/{productId}")
    @PreAuthorize("hasAnyRole('OWNER', 'STOCK_MANAGER')")
    public ResponseEntity<ApiResponse<ProductResponse>> updateProduct(
            @PathVariable UUID productId,
            @Valid @RequestBody UpdateProductRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                "Product updated successfully",
                productService.updateProduct(productId, request)));
    }

    @DeleteMapping("/admin/products/{productId}")
    @PreAuthorize("hasAnyRole('OWNER', 'STOCK_MANAGER')")
    public ResponseEntity<ApiResponse<Void>> deactivateProduct(@PathVariable UUID productId) {
        productService.deactivateProduct(productId);
        return ResponseEntity.ok(ApiResponse.success("Product deactivated successfully"));
    }

    @PostMapping("/admin/products/{productId}/reactivate")
    @PreAuthorize("hasAnyRole('OWNER', 'STOCK_MANAGER')")
    public ResponseEntity<ApiResponse<ProductResponse>> reactivateProduct(@PathVariable UUID productId) {
        return ResponseEntity.ok(ApiResponse.success(
                "Product reactivated successfully",
                productService.reactivateProduct(productId)));
    }

    @PostMapping("/admin/categories")
    @PreAuthorize("hasAnyRole('OWNER', 'STOCK_MANAGER')")
    public ResponseEntity<ApiResponse<CategoryResponse>> createCategory(@Valid @RequestBody CategoryRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Category created successfully", productService.createCategory(request)));
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.success(
                "Categories retrieved successfully",
                productService.getActiveCategories()));
    }
}
