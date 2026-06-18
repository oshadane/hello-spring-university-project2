package com.hellospring.dashboard.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import com.hellospring.appointment.entity.Appointment;
import com.hellospring.appointment.entity.AppointmentStatus;
import com.hellospring.appointment.repository.AppointmentRepository;
import com.hellospring.appointment.repository.AppointmentSlotRepository;
import com.hellospring.chatbot.entity.ChatConversation;
import com.hellospring.chatbot.entity.ChatConversationStatus;
import com.hellospring.chatbot.repository.ChatConversationRepository;
import com.hellospring.chatbot.repository.ChatMessageRepository;
import com.hellospring.dashboard.dto.DashboardSummaryResponse;
import com.hellospring.image_search.entity.ImageSearchLog;
import com.hellospring.image_search.entity.ImageSearchStatus;
import com.hellospring.image_search.repository.ImageSearchLogRepository;
import com.hellospring.inventory.entity.StockMovement;
import com.hellospring.inventory.entity.StockMovementType;
import com.hellospring.inventory.repository.StockMovementRepository;
import com.hellospring.notification.entity.NotificationLog;
import com.hellospring.notification.entity.NotificationStatus;
import com.hellospring.notification.entity.NotificationType;
import com.hellospring.notification.repository.NotificationLogRepository;
import com.hellospring.product.entity.Product;
import com.hellospring.product.entity.ProductStatus;
import com.hellospring.product.entity.ProductVariant;
import com.hellospring.product.repository.CategoryRepository;
import com.hellospring.product.repository.ProductRepository;
import com.hellospring.product.repository.ProductVariantRepository;
import com.hellospring.shop.dto.ShopStatusResponse;
import com.hellospring.shop.service.ShopSettingsService;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private ProductVariantRepository productVariantRepository;

    @Mock
    private StockMovementRepository stockMovementRepository;

    @Mock
    private AppointmentRepository appointmentRepository;

    @Mock
    private AppointmentSlotRepository appointmentSlotRepository;

    @Mock
    private NotificationLogRepository notificationLogRepository;

    @Mock
    private ChatConversationRepository chatConversationRepository;

    @Mock
    private ChatMessageRepository chatMessageRepository;

    @Mock
    private ImageSearchLogRepository imageSearchLogRepository;

    @Mock
    private ShopSettingsService shopSettingsService;

    private DashboardService dashboardService;

    @BeforeEach
    void setUp() {
        dashboardService = new DashboardService(
                productRepository,
                categoryRepository,
                productVariantRepository,
                stockMovementRepository,
                appointmentRepository,
                appointmentSlotRepository,
                notificationLogRepository,
                chatConversationRepository,
                chatMessageRepository,
                imageSearchLogRepository,
                shopSettingsService);
        ReflectionTestUtils.setField(dashboardService, "lowStockThreshold", 5);
        ReflectionTestUtils.setField(dashboardService, "recentActivityLimit", 10);
    }

    @Test
    void getSummaryAggregatesExistingModuleData() {
        Product product = Product.builder()
                .id(UUID.randomUUID())
                .name("Linen Shirt")
                .status(ProductStatus.ACTIVE)
                .isActive(true)
                .build();
        ProductVariant lowStockVariant = ProductVariant.builder()
                .id(UUID.randomUUID())
                .product(product)
                .sku("LINEN-SHIRT-M-BLUE")
                .size("M")
                .color("Blue")
                .availableQuantity(3)
                .damagedQuantity(1)
                .isActive(true)
                .build();

        LocalDate today = LocalDate.now();
        LocalDateTime now = LocalDateTime.now();
        Appointment appointment = Appointment.builder()
                .appointmentDate(today)
                .startTime(LocalTime.of(10, 0))
                .status(AppointmentStatus.PENDING)
                .createdAt(now.minusMinutes(5))
                .build();
        NotificationLog notification = NotificationLog.builder()
                .notificationType(NotificationType.APPOINTMENT_CONFIRMATION)
                .status(NotificationStatus.SENT)
                .createdAt(now.minusMinutes(4))
                .build();
        ChatConversation conversation = ChatConversation.builder()
                .status(ChatConversationStatus.ACTIVE)
                .createdAt(now.minusMinutes(3))
                .build();
        ImageSearchLog imageSearchLog = ImageSearchLog.builder()
                .status(ImageSearchStatus.SUCCESS)
                .predictedLabel("shirt")
                .createdAt(now.minusMinutes(2))
                .build();
        StockMovement stockMovement = StockMovement.builder()
                .movementType(StockMovementType.STOCK_IN)
                .quantity(7)
                .createdAt(now.minusMinutes(1))
                .build();

        when(productRepository.count()).thenReturn(4L);
        when(productRepository.countByStatusAndIsActiveTrue(ProductStatus.ACTIVE)).thenReturn(2L);
        when(productRepository.countByStatus(ProductStatus.DRAFT)).thenReturn(1L);
        when(productRepository.countByStatus(ProductStatus.OUT_OF_STOCK)).thenReturn(1L);
        when(productRepository.countByStatus(ProductStatus.DEACTIVATED)).thenReturn(0L);
        when(categoryRepository.count()).thenReturn(3L);
        when(productVariantRepository.count()).thenReturn(6L);
        when(productVariantRepository.countByIsActiveTrue()).thenReturn(5L);
        when(productVariantRepository.sumAvailableQuantity()).thenReturn(40L);
        when(productVariantRepository.sumDamagedQuantity()).thenReturn(2L);
        when(productVariantRepository.countLowStockActiveVariants(5, ProductStatus.ACTIVE)).thenReturn(1L);
        when(productVariantRepository.countOutOfStockActiveVariants(ProductStatus.ACTIVE)).thenReturn(1L);
        when(productVariantRepository.findLowStockActiveVariants(eq(ProductStatus.ACTIVE), eq(5), any(Pageable.class)))
                .thenReturn(List.of(lowStockVariant));

        when(stockMovementRepository.countByCreatedAtBetween(any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(8L);
        when(stockMovementRepository.countByMovementTypeAndCreatedAtBetween(
                eq(StockMovementType.STOCK_IN),
                any(LocalDateTime.class),
                any(LocalDateTime.class))).thenReturn(3L);
        when(stockMovementRepository.countByMovementTypeAndCreatedAtBetween(
                eq(StockMovementType.STOCK_OUT),
                any(LocalDateTime.class),
                any(LocalDateTime.class))).thenReturn(2L);
        when(stockMovementRepository.countByMovementTypeAndCreatedAtBetween(
                eq(StockMovementType.DAMAGED),
                any(LocalDateTime.class),
                any(LocalDateTime.class))).thenReturn(1L);

        when(appointmentRepository.count()).thenReturn(9L);
        when(appointmentRepository.countByStatus(AppointmentStatus.PENDING)).thenReturn(2L);
        when(appointmentRepository.countByStatus(AppointmentStatus.CONFIRMED)).thenReturn(2L);
        when(appointmentRepository.countByStatus(AppointmentStatus.REJECTED)).thenReturn(0L);
        when(appointmentRepository.countByStatus(AppointmentStatus.CANCELLED)).thenReturn(2L);
        when(appointmentRepository.countByStatus(AppointmentStatus.COMPLETED)).thenReturn(2L);
        when(appointmentRepository.countByStatus(AppointmentStatus.NO_SHOW)).thenReturn(1L);
        when(appointmentRepository.countByAppointmentDate(any(LocalDate.class))).thenReturn(2L);
        when(appointmentRepository.countByAppointmentDateGreaterThanEqualAndStatus(
                any(LocalDate.class),
                eq(AppointmentStatus.PENDING))).thenReturn(2L);
        when(appointmentRepository.countByAppointmentDateGreaterThanEqualAndStatus(
                any(LocalDate.class),
                eq(AppointmentStatus.CONFIRMED))).thenReturn(3L);
        when(appointmentSlotRepository.countAvailableSlotsByDate(any(LocalDate.class))).thenReturn(3L);

        when(notificationLogRepository.count()).thenReturn(11L);
        when(notificationLogRepository.countByStatus(NotificationStatus.PENDING)).thenReturn(2L);
        when(notificationLogRepository.countByStatus(NotificationStatus.SENT)).thenReturn(8L);
        when(notificationLogRepository.countByStatus(NotificationStatus.FAILED)).thenReturn(1L);
        when(notificationLogRepository.countByStatusAndCreatedAtBetween(
                eq(NotificationStatus.FAILED),
                any(LocalDateTime.class),
                any(LocalDateTime.class))).thenReturn(1L);

        when(chatConversationRepository.count()).thenReturn(12L);
        when(chatMessageRepository.count()).thenReturn(25L);
        when(chatConversationRepository.countByStatus(ChatConversationStatus.ACTIVE)).thenReturn(7L);
        when(chatConversationRepository.countByStatus(ChatConversationStatus.CLOSED)).thenReturn(5L);
        when(imageSearchLogRepository.count()).thenReturn(14L);
        when(imageSearchLogRepository.countByStatus(ImageSearchStatus.SUCCESS)).thenReturn(13L);
        when(imageSearchLogRepository.countByStatus(ImageSearchStatus.FAILED)).thenReturn(1L);

        when(shopSettingsService.getShopStatus()).thenReturn(new ShopStatusResponse(
                true,
                "Open today",
                "09:00",
                "18:00",
                "Asia/Colombo",
                "0112345678",
                "Colombo",
                30,
                now));

        when(appointmentRepository.findAll(any(Pageable.class))).thenReturn(new PageImpl<>(List.of(appointment)));
        when(notificationLogRepository.findAll(any(Pageable.class))).thenReturn(new PageImpl<>(List.of(notification)));
        when(chatConversationRepository.findAll(any(Pageable.class))).thenReturn(new PageImpl<>(List.of(conversation)));
        when(imageSearchLogRepository.findAll(any(Pageable.class))).thenReturn(new PageImpl<>(List.of(imageSearchLog)));
        when(stockMovementRepository.findAll(any(Pageable.class))).thenReturn(new PageImpl<>(List.of(stockMovement)));

        DashboardSummaryResponse response = dashboardService.getSummary();

        assertThat(response.productStats().totalProducts()).isEqualTo(4L);
        assertThat(response.inventoryStats().totalAvailableQuantity()).isEqualTo(40L);
        assertThat(response.appointmentStats().availableSlotsToday()).isEqualTo(3L);
        assertThat(response.notificationStats().failedNotificationsToday()).isEqualTo(1L);
        assertThat(response.aiStats().totalChatMessages()).isEqualTo(25L);
        assertThat(response.shopStatus().open()).isTrue();
        assertThat(response.shopStatus().timezone()).isEqualTo("Asia/Colombo");
        assertThat(response.lowStockVariants()).singleElement().satisfies(variant -> {
            assertThat(variant.productName()).isEqualTo("Linen Shirt");
            assertThat(variant.sku()).isEqualTo("LINEN-SHIRT-M-BLUE");
            assertThat(variant.availableQuantity()).isEqualTo(3);
        });
        assertThat(response.recentActivities())
                .extracting("type")
                .contains("APPOINTMENT", "NOTIFICATION", "CHATBOT", "IMAGE_SEARCH", "INVENTORY");
        assertThat(response.generatedAt()).isNotNull();
    }
}
