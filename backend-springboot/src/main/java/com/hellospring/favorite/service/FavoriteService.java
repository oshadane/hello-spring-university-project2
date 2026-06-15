package com.hellospring.favorite.service;

import com.hellospring.auth.security.CustomUserDetails;
import com.hellospring.common.exception.ResourceNotFoundException;
import com.hellospring.common.exception.UnauthorizedException;
import com.hellospring.favorite.dto.FavoriteResponse;
import com.hellospring.favorite.entity.Favorite;
import com.hellospring.favorite.entity.FavoriteSource;
import com.hellospring.favorite.mapper.FavoriteMapper;
import com.hellospring.favorite.repository.FavoriteRepository;
import com.hellospring.product.entity.ProductVariant;
import com.hellospring.product.repository.ProductVariantRepository;
import com.hellospring.user.entity.Role;
import com.hellospring.user.entity.User;
import com.hellospring.user.repository.UserRepository;
import java.util.Locale;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

@Service
@RequiredArgsConstructor
@Validated
public class FavoriteService {

    private static final String FAVORITE_NOT_FOUND_MESSAGE = "Favorite not found";
    private static final String VARIANT_NOT_FOUND_MESSAGE = "Product variant not found";
    private static final String AUTHENTICATED_USER_NOT_FOUND_MESSAGE = "Authenticated user not found";

    private final FavoriteRepository favoriteRepository;
    private final ProductVariantRepository productVariantRepository;
    private final UserRepository userRepository;
    private final FavoriteMapper favoriteMapper;

    @Transactional
    public FavoriteResponse addFavorite(UUID variantId) {
        User customer = getCurrentUser();

        return favoriteRepository.findByCustomerIdAndVariantId(customer.getId(), variantId)
                .map(favoriteMapper::toResponse)
                .orElseGet(() -> createFavorite(customer, findVariant(variantId)));
    }

    @Transactional(readOnly = true)
    public Page<FavoriteResponse> getMyFavorites(Pageable pageable) {
        User customer = getCurrentUser();
        return favoriteRepository.findByCustomerId(customer.getId(), pageable)
                .map(favoriteMapper::toResponse);
    }

    @Transactional
    public void removeFavorite(UUID variantId) {
        User customer = getCurrentUser();
        favoriteRepository.findByCustomerIdAndVariantId(customer.getId(), variantId)
                .orElseThrow(() -> new ResourceNotFoundException(FAVORITE_NOT_FOUND_MESSAGE));
        favoriteRepository.deleteByCustomerIdAndVariantId(customer.getId(), variantId);
    }

    private FavoriteResponse createFavorite(User customer, ProductVariant variant) {
        Favorite favorite = Favorite.builder()
                .customer(customer)
                .variant(variant)
                .source(FavoriteSource.WEB)
                .build();

        return favoriteMapper.toResponse(favoriteRepository.saveAndFlush(favorite));
    }

    private ProductVariant findVariant(UUID variantId) {
        return productVariantRepository.findById(variantId)
                .orElseThrow(() -> new ResourceNotFoundException(VARIANT_NOT_FOUND_MESSAGE));
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new UnauthorizedException("Authentication required");
        }

        User user;
        if (authentication.getPrincipal() instanceof CustomUserDetails userDetails) {
            user = userRepository.findByIdAndIsActiveTrue(userDetails.getUserId())
                    .orElseThrow(() -> new UnauthorizedException(AUTHENTICATED_USER_NOT_FOUND_MESSAGE));
        } else {
            String email = authentication.getName();
            if (email == null || email.isBlank()) {
                throw new UnauthorizedException(AUTHENTICATED_USER_NOT_FOUND_MESSAGE);
            }
            user = userRepository.findByEmailAndIsActiveTrue(email.trim().toLowerCase(Locale.ROOT))
                    .orElseThrow(() -> new UnauthorizedException(AUTHENTICATED_USER_NOT_FOUND_MESSAGE));
        }

        if (user.getRole() != Role.CUSTOMER) {
            throw new AccessDeniedException("Access denied");
        }
        return user;
    }
}
