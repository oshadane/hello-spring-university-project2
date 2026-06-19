package com.hellospring.cart.service;

import com.hellospring.auth.security.CustomUserDetails;
import com.hellospring.cart.dto.AddCartItemRequest;
import com.hellospring.cart.dto.CartResponse;
import com.hellospring.cart.dto.UpdateCartItemRequest;
import com.hellospring.cart.entity.Cart;
import com.hellospring.cart.entity.CartItem;
import com.hellospring.cart.entity.CartStatus;
import com.hellospring.cart.mapper.CartMapper;
import com.hellospring.cart.repository.CartItemRepository;
import com.hellospring.cart.repository.CartRepository;
import com.hellospring.common.exception.BadRequestException;
import com.hellospring.common.exception.ResourceNotFoundException;
import com.hellospring.common.exception.UnauthorizedException;
import com.hellospring.product.entity.ProductVariant;
import com.hellospring.product.repository.ProductVariantRepository;
import com.hellospring.user.entity.Role;
import com.hellospring.user.entity.User;
import com.hellospring.user.repository.UserRepository;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

@Service
@RequiredArgsConstructor
@Validated
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final CartMapper cartMapper;
    private final ProductVariantRepository productVariantRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public CartResponse getMyCart() {
        User customer = getCurrentUser();
        Cart cart = cartRepository.findByCustomerIdAndStatus(customer.getId(), CartStatus.ACTIVE)
                .orElse(null);
        if (cart == null) {
            // Return an empty response or create one lazily. We'll return a simulated empty one
            // until they add an item, to save DB rows. Wait, instructions:
            // "If no active cart exists, create an empty ACTIVE cart or return empty cart response. 
            // Preferred: create active cart lazily when customer first accesses cart."
            // But we are in readOnly = true right now. Returning an empty cart response is fine.
            return new CartResponse(null, customer.getId(), CartStatus.ACTIVE, java.util.List.of(), 0, java.math.BigDecimal.ZERO, null, null);
        }
        return cartMapper.toResponse(cart, cart.getItems());
    }

    @Transactional
    public CartResponse addItem(AddCartItemRequest request) {
        User customer = getCurrentUser();
        Cart cart = getOrCreateActiveCart(customer);

        ProductVariant variant = productVariantRepository.findById(request.variantId())
                .orElseThrow(() -> new ResourceNotFoundException("Variant not found"));

        if (!Boolean.TRUE.equals(variant.getIsActive())) {
            throw new BadRequestException("Variant is not active");
        }
        
        if (variant.getProduct() == null || !Boolean.TRUE.equals(variant.getProduct().getIsActive())) {
            throw new BadRequestException("Product is not active");
        }

        if (request.quantity() <= 0) {
            throw new BadRequestException("Quantity must be positive");
        }

        if (request.quantity() > variant.getAvailableQuantity()) {
            throw new BadRequestException("Requested quantity exceeds available stock");
        }

        Optional<CartItem> existingItemOpt = cartItemRepository.findByCartIdAndVariantId(cart.getId(), variant.getId());

        if (existingItemOpt.isPresent()) {
            CartItem item = existingItemOpt.get();
            int newQuantity = item.getQuantity() + request.quantity();
            if (newQuantity > variant.getAvailableQuantity()) {
                throw new BadRequestException("Total quantity exceeds available stock");
            }
            item.setQuantity(newQuantity);
            item.setUnitPriceSnapshot(variant.getPrice());
            cartItemRepository.save(item);
        } else {
            CartItem newItem = CartItem.builder()
                    .cart(cart)
                    .variant(variant)
                    .quantity(request.quantity())
                    .unitPriceSnapshot(variant.getPrice())
                    .build();
            cartItemRepository.save(newItem);
            cart.getItems().add(newItem);
        }

        // flush so mapper gets updated items if needed, or we just rely on hibernate 
        // since we are fetching from DB or already populated list.
        Cart savedCart = cartRepository.save(cart);
        
        // Refresh the cart from DB to ensure accurate state in response
        return cartMapper.toResponse(savedCart, savedCart.getItems());
    }

    @Transactional
    public CartResponse updateItem(UUID cartItemId, UpdateCartItemRequest request) {
        User customer = getCurrentUser();
        Cart cart = cartRepository.findByCustomerIdAndStatus(customer.getId(), CartStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Active cart not found"));

        CartItem item = cartItemRepository.findByIdAndCartId(cartItemId, cart.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        if (request.quantity() <= 0) {
            throw new BadRequestException("Quantity must be positive");
        }

        ProductVariant variant = item.getVariant();
        if (request.quantity() > variant.getAvailableQuantity()) {
            throw new BadRequestException("Requested quantity exceeds available stock");
        }

        item.setQuantity(request.quantity());
        item.setUnitPriceSnapshot(variant.getPrice());
        cartItemRepository.save(item);

        return cartMapper.toResponse(cart, cart.getItems());
    }

    @Transactional
    public CartResponse removeItem(UUID cartItemId) {
        User customer = getCurrentUser();
        Cart cart = cartRepository.findByCustomerIdAndStatus(customer.getId(), CartStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Active cart not found"));

        CartItem item = cartItemRepository.findByIdAndCartId(cartItemId, cart.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        cartItemRepository.delete(item);
        cart.getItems().remove(item);

        return cartMapper.toResponse(cart, cart.getItems());
    }

    @Transactional
    public CartResponse clearCart() {
        User customer = getCurrentUser();
        Cart cart = cartRepository.findByCustomerIdAndStatus(customer.getId(), CartStatus.ACTIVE)
                .orElse(null);

        if (cart != null) {
            cartItemRepository.deleteByCartId(cart.getId());
            cart.getItems().clear();
            return cartMapper.toResponse(cart, cart.getItems());
        }

        return new CartResponse(null, customer.getId(), CartStatus.ACTIVE, java.util.List.of(), 0, java.math.BigDecimal.ZERO, null, null);
    }

    private Cart getOrCreateActiveCart(User customer) {
        return cartRepository.findByCustomerIdAndStatus(customer.getId(), CartStatus.ACTIVE)
                .orElseGet(() -> {
                    Cart newCart = Cart.builder()
                            .customer(customer)
                            .status(CartStatus.ACTIVE)
                            .build();
                    return cartRepository.save(newCart);
                });
    }

    Cart getActiveCartEntityForCurrentCustomer() {
        User customer = getCurrentUser();
        return cartRepository.findByCustomerIdAndStatus(customer.getId(), CartStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Active cart not found"));
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new UnauthorizedException("Authentication required");
        }

        User user;
        if (authentication.getPrincipal() instanceof CustomUserDetails userDetails) {
            user = userRepository.findByIdAndIsActiveTrue(userDetails.getUserId())
                    .orElseThrow(() -> new UnauthorizedException("Authenticated user not found"));
        } else {
            String email = authentication.getName();
            if (email == null || email.isBlank()) {
                throw new UnauthorizedException("Authenticated user not found");
            }
            user = userRepository.findByEmailAndIsActiveTrue(email.trim().toLowerCase(Locale.ROOT))
                    .orElseThrow(() -> new UnauthorizedException("Authenticated user not found"));
        }

        if (user.getRole() != Role.CUSTOMER) {
            throw new AccessDeniedException("Access denied");
        }
        return user;
    }
}
