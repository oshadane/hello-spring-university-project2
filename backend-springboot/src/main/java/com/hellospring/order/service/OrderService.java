package com.hellospring.order.service;

import com.hellospring.auth.security.CustomUserDetails;
import com.hellospring.cart.entity.Cart;
import com.hellospring.cart.entity.CartItem;
import com.hellospring.cart.entity.CartStatus;
import com.hellospring.cart.repository.CartRepository;
import com.hellospring.common.exception.BadRequestException;
import com.hellospring.common.exception.ResourceNotFoundException;
import com.hellospring.inventory.service.InventoryService;
import com.hellospring.order.dto.CreateOrderFromCartRequest;
import com.hellospring.order.dto.OrderResponse;
import com.hellospring.order.entity.Order;
import com.hellospring.order.entity.OrderItem;
import com.hellospring.order.entity.OrderStatus;
import com.hellospring.order.mapper.OrderMapper;
import com.hellospring.order.repository.OrderItemRepository;
import com.hellospring.order.repository.OrderRepository;
import com.hellospring.product.entity.ProductVariant;
import com.hellospring.user.entity.User;
import com.hellospring.user.repository.UserRepository;
import com.hellospring.payment.repository.PaymentRepository;
import com.hellospring.payment.entity.Payment;
import com.hellospring.payment.entity.PaymentStatus;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

@Service
@RequiredArgsConstructor
@Validated
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final OrderMapper orderMapper;
    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final InventoryService inventoryService;
    private final PaymentRepository paymentRepository;

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final DateTimeFormatter ORDER_NUMBER_FORMAT = DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss");

    @Transactional
    public OrderResponse createOrderFromCart(@Valid CreateOrderFromCartRequest request) {
        UUID customerId = getCurrentUserId();
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        Cart cart = cartRepository.findByCustomerIdAndStatus(customerId, CartStatus.ACTIVE)
                .orElseThrow(() -> new BadRequestException("Active cart not found"));

        if (cart.getItems() == null || cart.getItems().isEmpty()) {
            throw new BadRequestException("Cart is empty");
        }

        BigDecimal subtotal = BigDecimal.ZERO;
        String orderNumber = generateUniqueOrderNumber();

        Order order = Order.builder()
                .orderNumber(orderNumber)
                .customer(customer)
                .status(OrderStatus.PENDING_PAYMENT)
                .customerNote(request.customerNote())
                .subtotal(BigDecimal.ZERO)
                .totalAmount(BigDecimal.ZERO)
                .build();
        
        order = orderRepository.save(order);

        for (CartItem cartItem : cart.getItems()) {
            ProductVariant variant = cartItem.getVariant();
            if (variant == null) {
                throw new BadRequestException("Variant not found in cart item");
            }
            if (!Boolean.TRUE.equals(variant.getIsActive())) {
                throw new BadRequestException("Product variant is inactive: " + variant.getSku());
            }
            if (variant.getProduct() == null || !Boolean.TRUE.equals(variant.getProduct().getIsActive())) {
                throw new BadRequestException("Parent product is inactive for variant: " + variant.getSku());
            }
            if (cartItem.getQuantity() <= 0) {
                throw new BadRequestException("Invalid quantity for variant: " + variant.getSku());
            }

            inventoryService.reserveStock(variant, cartItem.getQuantity(), "Reserved for order " + orderNumber, customerId);

            String productName = variant.getProduct().getName();
            String categoryName = variant.getProduct().getCategory() != null ? variant.getProduct().getCategory().getName() : null;
            String imageUrl = variant.getProduct().getImages().isEmpty() ? null : variant.getProduct().getImages().get(0).getImageUrl();
            
            BigDecimal unitPrice = variant.getPrice();
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(cartItem.getQuantity()));
            subtotal = subtotal.add(lineTotal);

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .variant(variant)
                    .productNameSnapshot(productName)
                    .categoryNameSnapshot(categoryName)
                    .skuSnapshot(variant.getSku())
                    .sizeSnapshot(variant.getSize())
                    .colorSnapshot(variant.getColor())
                    .unitPriceSnapshot(unitPrice)
                    .quantity(cartItem.getQuantity())
                    .lineTotal(lineTotal)
                    .imageUrlSnapshot(imageUrl)
                    .build();

            order.getItems().add(orderItem);
        }

        order.setSubtotal(subtotal);
        order.setTotalAmount(subtotal); 
        
        cart.setStatus(CartStatus.CHECKED_OUT);
        cartRepository.save(cart);

        order = orderRepository.save(order);
        return orderMapper.toResponse(order, order.getItems());
    }

    @Transactional(readOnly = true)
    public Page<OrderResponse> getMyOrders(Pageable pageable) {
        UUID customerId = getCurrentUserId();
        return orderRepository.findByCustomerId(customerId, pageable)
                .map(order -> orderMapper.toResponse(order, order.getItems()));
    }

    @Transactional(readOnly = true)
    public OrderResponse getMyOrder(UUID orderId) {
        UUID customerId = getCurrentUserId();
        Order order = orderRepository.findByIdAndCustomerId(orderId, customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        return orderMapper.toResponse(order, order.getItems());
    }

    @Transactional
    public OrderResponse cancelMyOrder(UUID orderId) {
        UUID customerId = getCurrentUserId();
        Order order = orderRepository.findByIdAndCustomerId(orderId, customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (order.getStatus() != OrderStatus.PENDING_PAYMENT && order.getStatus() != OrderStatus.PENDING_BANK_TRANSFER) {
            throw new BadRequestException("Only pending orders can be cancelled");
        }

        for (OrderItem item : order.getItems()) {
            if (item.getVariant() != null) {
                inventoryService.releaseReservedStock(
                    item.getVariant(), 
                    item.getQuantity(), 
                    "Reservation released for cancelled order " + order.getOrderNumber(), 
                    customerId
                );
            }
        }

        order.setStatus(OrderStatus.CANCELLED);
        order.setCancelledAt(LocalDateTime.now());
        order = orderRepository.save(order);

        paymentRepository.findByOrderId(orderId).ifPresent(payment -> {
            payment.setStatus(PaymentStatus.CANCELLED);
            paymentRepository.save(payment);
        });

        return orderMapper.toResponse(order, order.getItems());
    }

    @Transactional(readOnly = true)
    public Page<OrderResponse> getAdminOrders(OrderStatus status, Pageable pageable) {
        if (status != null) {
            return orderRepository.findByStatus(status, pageable)
                    .map(order -> orderMapper.toResponse(order, order.getItems()));
        }
        return orderRepository.findAll(pageable)
                .map(order -> orderMapper.toResponse(order, order.getItems()));
    }

    @Transactional(readOnly = true)
    public OrderResponse getAdminOrder(UUID orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        return orderMapper.toResponse(order, order.getItems());
    }

    private String generateUniqueOrderNumber() {
        String orderNumber;
        do {
            String timestamp = LocalDateTime.now().format(ORDER_NUMBER_FORMAT);
            String randomStr = generateRandomString(4);
            orderNumber = "ORD-" + timestamp + "-" + randomStr;
        } while (orderRepository.existsByOrderNumber(orderNumber));
        return orderNumber;
    }

    private String generateRandomString(int length) {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            sb.append(chars.charAt(RANDOM.nextInt(chars.length())));
        }
        return sb.toString();
    }

    private UUID getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof CustomUserDetails userDetails) {
            return userDetails.getUserId();
        }
        throw new org.springframework.security.access.AccessDeniedException("User not authenticated");
    }
}
