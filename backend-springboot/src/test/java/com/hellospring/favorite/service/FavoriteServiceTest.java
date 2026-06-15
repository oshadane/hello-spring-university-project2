package com.hellospring.favorite.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hellospring.auth.security.CustomUserDetails;
import com.hellospring.common.exception.ResourceNotFoundException;
import com.hellospring.favorite.dto.FavoriteResponse;
import com.hellospring.favorite.entity.Favorite;
import com.hellospring.favorite.entity.FavoriteSource;
import com.hellospring.favorite.mapper.FavoriteMapper;
import com.hellospring.favorite.repository.FavoriteRepository;
import com.hellospring.product.entity.Product;
import com.hellospring.product.entity.ProductImage;
import com.hellospring.product.entity.ProductVariant;
import com.hellospring.product.repository.ProductVariantRepository;
import com.hellospring.user.entity.Role;
import com.hellospring.user.entity.User;
import com.hellospring.user.repository.UserRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

@ExtendWith(MockitoExtension.class)
class FavoriteServiceTest {

    @Mock
    private FavoriteRepository favoriteRepository;

    @Mock
    private ProductVariantRepository productVariantRepository;

    @Mock
    private UserRepository userRepository;

    private FavoriteService favoriteService;

    @BeforeEach
    void setUp() {
        favoriteService = new FavoriteService(
                favoriteRepository,
                productVariantRepository,
                userRepository,
                new FavoriteMapper());
        lenient().when(favoriteRepository.saveAndFlush(any(Favorite.class)))
                .thenAnswer(invocation -> {
                    Favorite favorite = invocation.getArgument(0);
                    favorite.setId(UUID.randomUUID());
                    favorite.setCreatedAt(LocalDateTime.now());
                    return favorite;
                });
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void addFavoriteCreatesWebFavoriteForCurrentCustomerAndMapsPrimaryImage() {
        User customer = authenticate(Role.CUSTOMER);
        ProductVariant variant = variant(UUID.randomUUID());
        when(favoriteRepository.findByCustomerIdAndVariantId(customer.getId(), variant.getId()))
                .thenReturn(Optional.empty());
        when(productVariantRepository.findById(variant.getId())).thenReturn(Optional.of(variant));

        FavoriteResponse response = favoriteService.addFavorite(variant.getId());

        assertThat(response.customerId()).isEqualTo(customer.getId());
        assertThat(response.variantId()).isEqualTo(variant.getId());
        assertThat(response.productName()).isEqualTo("Spring Dress");
        assertThat(response.imageUrl()).isEqualTo("https://images.example/primary.jpg");
        assertThat(response.source()).isEqualTo(FavoriteSource.WEB);

        ArgumentCaptor<Favorite> favoriteCaptor = ArgumentCaptor.forClass(Favorite.class);
        verify(favoriteRepository).saveAndFlush(favoriteCaptor.capture());
        assertThat(favoriteCaptor.getValue().getCustomer()).isSameAs(customer);
        assertThat(favoriteCaptor.getValue().getVariant()).isSameAs(variant);
        assertThat(favoriteCaptor.getValue().getQrCode()).isNull();
    }

    @Test
    void addFavoriteReturnsExistingFavoriteWithoutCreatingDuplicate() {
        User customer = authenticate(Role.CUSTOMER);
        ProductVariant variant = variant(UUID.randomUUID());
        Favorite existing = favorite(customer, variant);
        when(favoriteRepository.findByCustomerIdAndVariantId(customer.getId(), variant.getId()))
                .thenReturn(Optional.of(existing));

        FavoriteResponse response = favoriteService.addFavorite(variant.getId());

        assertThat(response.id()).isEqualTo(existing.getId());
        verify(productVariantRepository, never()).findById(any(UUID.class));
        verify(favoriteRepository, never()).saveAndFlush(any(Favorite.class));
    }

    @Test
    void getMyFavoritesUsesOnlyCurrentCustomerId() {
        User customer = authenticate(Role.CUSTOMER);
        PageRequest pageable = PageRequest.of(0, 10);
        Favorite favorite = favorite(customer, variant(UUID.randomUUID()));
        when(favoriteRepository.findByCustomerId(customer.getId(), pageable))
                .thenReturn(new PageImpl<>(List.of(favorite), pageable, 1));

        FavoriteResponse response = favoriteService.getMyFavorites(pageable).getContent().get(0);

        assertThat(response.customerId()).isEqualTo(customer.getId());
        verify(favoriteRepository).findByCustomerId(customer.getId(), pageable);
    }

    @Test
    void removeFavoriteDeletesOnlyCurrentCustomerFavorite() {
        User customer = authenticate(Role.CUSTOMER);
        ProductVariant variant = variant(UUID.randomUUID());
        when(favoriteRepository.findByCustomerIdAndVariantId(customer.getId(), variant.getId()))
                .thenReturn(Optional.of(favorite(customer, variant)));

        favoriteService.removeFavorite(variant.getId());

        verify(favoriteRepository).deleteByCustomerIdAndVariantId(customer.getId(), variant.getId());
    }

    @Test
    void removeFavoriteRejectsMissingFavorite() {
        User customer = authenticate(Role.CUSTOMER);
        UUID variantId = UUID.randomUUID();
        when(favoriteRepository.findByCustomerIdAndVariantId(customer.getId(), variantId))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> favoriteService.removeFavorite(variantId))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Favorite not found");

        verify(favoriteRepository, never()).deleteByCustomerIdAndVariantId(any(UUID.class), any(UUID.class));
    }

    @Test
    void favoriteOperationsRejectNonCustomerUser() {
        authenticate(Role.STOCK_MANAGER);

        assertThatThrownBy(() -> favoriteService.addFavorite(UUID.randomUUID()))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessage("Access denied");

        verify(favoriteRepository, never()).saveAndFlush(any(Favorite.class));
    }

    private User authenticate(Role role) {
        User user = User.builder()
                .id(UUID.randomUUID())
                .email(role.name().toLowerCase() + "@example.com")
                .passwordHash("hash")
                .role(role)
                .isActive(true)
                .build();
        CustomUserDetails userDetails = new CustomUserDetails(user);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities()));
        when(userRepository.findByIdAndIsActiveTrue(user.getId())).thenReturn(Optional.of(user));
        return user;
    }

    private Favorite favorite(User customer, ProductVariant variant) {
        return Favorite.builder()
                .id(UUID.randomUUID())
                .customer(customer)
                .variant(variant)
                .source(FavoriteSource.WEB)
                .createdAt(LocalDateTime.now())
                .build();
    }

    private ProductVariant variant(UUID variantId) {
        Product product = Product.builder()
                .id(UUID.randomUUID())
                .name("Spring Dress")
                .images(List.of(
                        ProductImage.builder()
                                .imageUrl("https://images.example/fallback.jpg")
                                .sortOrder(0)
                                .isPrimary(false)
                                .build(),
                        ProductImage.builder()
                                .imageUrl("https://images.example/primary.jpg")
                                .sortOrder(1)
                                .isPrimary(true)
                                .build()))
                .build();

        return ProductVariant.builder()
                .id(variantId)
                .product(product)
                .sku("HS-DRS-0001-S-RED")
                .size("S")
                .color("Red")
                .price(new BigDecimal("49.99"))
                .availableQuantity(5)
                .damagedQuantity(0)
                .reservedQuantity(0)
                .lowStockThreshold(2)
                .isActive(true)
                .build();
    }
}
