package com.hellospring.favorite.controller;

import com.hellospring.common.response.ApiResponse;
import com.hellospring.favorite.dto.FavoriteResponse;
import com.hellospring.favorite.service.FavoriteService;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/favorites")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
public class FavoriteController {

    private final FavoriteService favoriteService;

    @PostMapping("/{variantId}")
    public ResponseEntity<ApiResponse<FavoriteResponse>> addFavorite(@PathVariable UUID variantId) {
        return ResponseEntity.ok(ApiResponse.success(
                "Favorite added successfully",
                favoriteService.addFavorite(variantId)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<FavoriteResponse>>> getMyFavorites(Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(
                "Favorites retrieved successfully",
                favoriteService.getMyFavorites(pageable)));
    }

    @DeleteMapping("/{variantId}")
    public ResponseEntity<ApiResponse<Void>> removeFavorite(@PathVariable UUID variantId) {
        favoriteService.removeFavorite(variantId);
        return ResponseEntity.ok(ApiResponse.success("Favorite removed successfully"));
    }
}
