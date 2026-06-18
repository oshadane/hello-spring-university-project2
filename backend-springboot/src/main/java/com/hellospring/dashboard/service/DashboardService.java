package com.hellospring.dashboard.service;

import com.hellospring.appointment.entity.Appointment;
import com.hellospring.appointment.entity.AppointmentStatus;
import com.hellospring.appointment.repository.AppointmentRepository;
import com.hellospring.appointment.repository.AppointmentSlotRepository;
import com.hellospring.chatbot.entity.ChatConversation;
import com.hellospring.chatbot.entity.ChatConversationStatus;
import com.hellospring.chatbot.repository.ChatConversationRepository;
import com.hellospring.chatbot.repository.ChatMessageRepository;
import com.hellospring.dashboard.dto.AiDashboardStatsResponse;
import com.hellospring.dashboard.dto.AppointmentDashboardStatsResponse;
import com.hellospring.dashboard.dto.DashboardSummaryResponse;
import com.hellospring.dashboard.dto.InventoryDashboardStatsResponse;
import com.hellospring.dashboard.dto.LowStockVariantResponse;
import com.hellospring.dashboard.dto.NotificationDashboardStatsResponse;
import com.hellospring.dashboard.dto.ProductDashboardStatsResponse;
import com.hellospring.dashboard.dto.RecentActivityResponse;
import com.hellospring.dashboard.dto.ShopDashboardStatusResponse;
import com.hellospring.image_search.entity.ImageSearchLog;
import com.hellospring.image_search.entity.ImageSearchStatus;
import com.hellospring.image_search.repository.ImageSearchLogRepository;
import com.hellospring.inventory.entity.StockMovement;
import com.hellospring.inventory.entity.StockMovementType;
import com.hellospring.inventory.repository.StockMovementRepository;
import com.hellospring.notification.entity.NotificationLog;
import com.hellospring.notification.entity.NotificationStatus;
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
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private static final int DEFAULT_LOW_STOCK_THRESHOLD = 5;
    private static final int LOW_STOCK_VARIANT_LIMIT = 10;
    private static final int DEFAULT_RECENT_ACTIVITY_LIMIT = 10;
    private static final int MAX_RECENT_ACTIVITY_LIMIT = 20;

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductVariantRepository productVariantRepository;
    private final StockMovementRepository stockMovementRepository;
    private final AppointmentRepository appointmentRepository;
    private final AppointmentSlotRepository appointmentSlotRepository;
    private final NotificationLogRepository notificationLogRepository;
    private final ChatConversationRepository chatConversationRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final ImageSearchLogRepository imageSearchLogRepository;
    private final ShopSettingsService shopSettingsService;

    @Value("${app.dashboard.low-stock-threshold:5}")
    private int lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD;

    @Value("${app.dashboard.recent-activity-limit:10}")
    private int recentActivityLimit = DEFAULT_RECENT_ACTIVITY_LIMIT;

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary() {
        LocalDate today = LocalDate.now();
        LocalDateTime generatedAt = LocalDateTime.now();
        LocalDateTime startOfToday = today.atStartOfDay();
        LocalDateTime endOfToday = today.atTime(LocalTime.MAX);

        return new DashboardSummaryResponse(
                getProductStats(),
                getInventoryStats(startOfToday, endOfToday),
                getAppointmentStats(today),
                getNotificationStats(startOfToday, endOfToday),
                getAiStats(),
                getShopStatus(),
                getLowStockVariants(),
                getRecentActivities(),
                generatedAt);
    }

    private ProductDashboardStatsResponse getProductStats() {
        return new ProductDashboardStatsResponse(
                productRepository.count(),
                productRepository.countByStatusAndIsActiveTrue(ProductStatus.ACTIVE),
                productRepository.countByStatus(ProductStatus.DRAFT),
                productRepository.countByStatus(ProductStatus.OUT_OF_STOCK),
                productRepository.countByStatus(ProductStatus.DEACTIVATED),
                categoryRepository.count(),
                productVariantRepository.count(),
                productVariantRepository.countByIsActiveTrue());
    }

    private InventoryDashboardStatsResponse getInventoryStats(
            LocalDateTime startOfToday,
            LocalDateTime endOfToday) {
        int threshold = normalizedLowStockThreshold();

        return new InventoryDashboardStatsResponse(
                safeLong(productVariantRepository.sumAvailableQuantity()),
                safeLong(productVariantRepository.sumDamagedQuantity()),
                productVariantRepository.countLowStockActiveVariants(threshold, ProductStatus.ACTIVE),
                productVariantRepository.countOutOfStockActiveVariants(ProductStatus.ACTIVE),
                stockMovementRepository.countByCreatedAtBetween(startOfToday, endOfToday),
                stockMovementRepository.countByMovementTypeAndCreatedAtBetween(
                        StockMovementType.STOCK_IN,
                        startOfToday,
                        endOfToday),
                stockMovementRepository.countByMovementTypeAndCreatedAtBetween(
                        StockMovementType.STOCK_OUT,
                        startOfToday,
                        endOfToday),
                stockMovementRepository.countByMovementTypeAndCreatedAtBetween(
                        StockMovementType.DAMAGED,
                        startOfToday,
                        endOfToday));
    }

    private AppointmentDashboardStatsResponse getAppointmentStats(LocalDate today) {
        long pendingCount = appointmentRepository.countByStatus(AppointmentStatus.PENDING);
        long confirmedCount = appointmentRepository.countByStatus(AppointmentStatus.CONFIRMED);
        long upcomingPending = appointmentRepository.countByAppointmentDateGreaterThanEqualAndStatus(
                today, AppointmentStatus.PENDING);
        long upcomingConfirmed = appointmentRepository.countByAppointmentDateGreaterThanEqualAndStatus(
                today, AppointmentStatus.CONFIRMED);

        return new AppointmentDashboardStatsResponse(
                appointmentRepository.count(),
                pendingCount,
                confirmedCount,
                appointmentRepository.countByStatus(AppointmentStatus.REJECTED),
                appointmentRepository.countByStatus(AppointmentStatus.CANCELLED),
                appointmentRepository.countByStatus(AppointmentStatus.COMPLETED),
                appointmentRepository.countByStatus(AppointmentStatus.NO_SHOW),
                appointmentRepository.countByAppointmentDate(today),
                upcomingPending + upcomingConfirmed,
                appointmentSlotRepository.countAvailableSlotsByDate(today));
    }

    private NotificationDashboardStatsResponse getNotificationStats(
            LocalDateTime startOfToday,
            LocalDateTime endOfToday) {
        return new NotificationDashboardStatsResponse(
                notificationLogRepository.count(),
                notificationLogRepository.countByStatus(NotificationStatus.PENDING),
                notificationLogRepository.countByStatus(NotificationStatus.SENT),
                notificationLogRepository.countByStatus(NotificationStatus.FAILED),
                notificationLogRepository.countByStatusAndCreatedAtBetween(
                        NotificationStatus.FAILED,
                        startOfToday,
                        endOfToday));
    }

    private AiDashboardStatsResponse getAiStats() {
        return new AiDashboardStatsResponse(
                chatConversationRepository.count(),
                chatMessageRepository.count(),
                chatConversationRepository.countByStatus(ChatConversationStatus.ACTIVE),
                chatConversationRepository.countByStatus(ChatConversationStatus.CLOSED),
                imageSearchLogRepository.count(),
                imageSearchLogRepository.countByStatus(ImageSearchStatus.SUCCESS),
                imageSearchLogRepository.countByStatus(ImageSearchStatus.FAILED));
    }

    private ShopDashboardStatusResponse getShopStatus() {
        ShopStatusResponse shopStatus = shopSettingsService.getShopStatus();
        return new ShopDashboardStatusResponse(
                shopStatus.open(),
                shopStatus.message(),
                shopStatus.openTime(),
                shopStatus.closeTime(),
                shopStatus.timezone());
    }

    private List<LowStockVariantResponse> getLowStockVariants() {
        return productVariantRepository.findLowStockActiveVariants(
                        ProductStatus.ACTIVE,
                        normalizedLowStockThreshold(),
                        PageRequest.of(0, LOW_STOCK_VARIANT_LIMIT))
                .stream()
                .map(this::toLowStockResponse)
                .toList();
    }

    private LowStockVariantResponse toLowStockResponse(ProductVariant variant) {
        Product product = variant.getProduct();
        return new LowStockVariantResponse(
                variant.getId(),
                product == null ? null : product.getId(),
                product == null ? null : product.getName(),
                variant.getSku(),
                variant.getSize(),
                variant.getColor(),
                variant.getAvailableQuantity(),
                variant.getDamagedQuantity());
    }

    private List<RecentActivityResponse> getRecentActivities() {
        int limit = normalizedRecentActivityLimit();
        Pageable recentPage = PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "createdAt"));
        List<RecentActivityResponse> activities = new ArrayList<>();

        appointmentRepository.findAll(recentPage).forEach(appointment ->
                activities.add(toAppointmentActivity(appointment)));
        notificationLogRepository.findAll(recentPage).forEach(notification ->
                activities.add(toNotificationActivity(notification)));
        chatConversationRepository.findAll(recentPage).forEach(conversation ->
                activities.add(toChatbotActivity(conversation)));
        imageSearchLogRepository.findAll(recentPage).forEach(log ->
                activities.add(toImageSearchActivity(log)));
        stockMovementRepository.findAll(recentPage).forEach(movement ->
                activities.add(toInventoryActivity(movement)));

        return activities.stream()
                .sorted(Comparator.comparing(
                        RecentActivityResponse::createdAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(limit)
                .toList();
    }

    private RecentActivityResponse toAppointmentActivity(Appointment appointment) {
        return new RecentActivityResponse(
                "APPOINTMENT",
                "Appointment " + appointment.getStatus(),
                "Scheduled for " + appointment.getAppointmentDate() + " at " + appointment.getStartTime(),
                appointment.getCreatedAt());
    }

    private RecentActivityResponse toNotificationActivity(NotificationLog notification) {
        return new RecentActivityResponse(
                "NOTIFICATION",
                "Notification " + notification.getStatus(),
                "Type " + notification.getNotificationType(),
                notification.getCreatedAt());
    }

    private RecentActivityResponse toChatbotActivity(ChatConversation conversation) {
        return new RecentActivityResponse(
                "CHATBOT",
                "Chat conversation " + conversation.getStatus(),
                "Conversation created",
                conversation.getCreatedAt());
    }

    private RecentActivityResponse toImageSearchActivity(ImageSearchLog log) {
        String description = log.getPredictedLabel() == null || log.getPredictedLabel().isBlank()
                ? "Image search processed"
                : "Matched " + log.getPredictedLabel();
        return new RecentActivityResponse(
                "IMAGE_SEARCH",
                "Image search " + log.getStatus(),
                description,
                log.getCreatedAt());
    }

    private RecentActivityResponse toInventoryActivity(StockMovement movement) {
        return new RecentActivityResponse(
                "INVENTORY",
                "Stock movement " + movement.getMovementType(),
                "Quantity " + movement.getQuantity(),
                movement.getCreatedAt());
    }

    private int normalizedLowStockThreshold() {
        return lowStockThreshold < 0 ? DEFAULT_LOW_STOCK_THRESHOLD : lowStockThreshold;
    }

    private int normalizedRecentActivityLimit() {
        if (recentActivityLimit <= 0) {
            return DEFAULT_RECENT_ACTIVITY_LIMIT;
        }
        return Math.min(recentActivityLimit, MAX_RECENT_ACTIVITY_LIMIT);
    }

    private long safeLong(Long value) {
        return value == null ? 0L : value;
    }
}
