package com.hellospring.appointment.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hellospring.appointment.dto.AppointmentResponse;
import com.hellospring.appointment.dto.AvailableSlotResponse;
import com.hellospring.appointment.dto.BookAppointmentRequest;
import com.hellospring.appointment.dto.CreateAppointmentSlotRequest;
import com.hellospring.appointment.entity.Appointment;
import com.hellospring.appointment.entity.AppointmentFavoriteSnapshot;
import com.hellospring.appointment.entity.AppointmentSlot;
import com.hellospring.appointment.entity.AppointmentStatus;
import com.hellospring.appointment.mapper.AppointmentMapper;
import com.hellospring.appointment.repository.AppointmentRepository;
import com.hellospring.appointment.repository.AppointmentSlotRepository;
import com.hellospring.auth.security.CustomUserDetails;
import com.hellospring.common.exception.BadRequestException;
import com.hellospring.common.exception.ConflictException;
import com.hellospring.favorite.entity.Favorite;
import com.hellospring.favorite.entity.FavoriteSource;
import com.hellospring.favorite.repository.FavoriteRepository;
import com.hellospring.notification.service.NotificationService;
import com.hellospring.product.entity.Product;
import com.hellospring.product.entity.ProductVariant;
import com.hellospring.user.entity.Role;
import com.hellospring.user.entity.User;
import com.hellospring.user.repository.UserRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

@ExtendWith(MockitoExtension.class)
class AppointmentServiceTest {

    @Mock
    private AppointmentRepository appointmentRepository;

    @Mock
    private AppointmentSlotRepository appointmentSlotRepository;

    @Mock
    private FavoriteRepository favoriteRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private NotificationService notificationService;

    private AppointmentService appointmentService;

    @BeforeEach
    void setUp() {
        appointmentService = new AppointmentService(
                appointmentRepository,
                appointmentSlotRepository,
                favoriteRepository,
                userRepository,
                new AppointmentMapper(),
                notificationService);

        lenient().when(appointmentRepository.saveAndFlush(any(Appointment.class)))
                .thenAnswer(invocation -> {
                    Appointment appointment = invocation.getArgument(0);
                    if (appointment.getId() == null) {
                        appointment.setId(UUID.randomUUID());
                    }
                    appointment.setCreatedAt(LocalDateTime.now());
                    appointment.setUpdatedAt(LocalDateTime.now());
                    if (appointment.getFavoriteSnapshots() != null) {
                        for (AppointmentFavoriteSnapshot snapshot : appointment.getFavoriteSnapshots()) {
                            if (snapshot.getId() == null) {
                                snapshot.setId(UUID.randomUUID());
                            }
                            snapshot.setCreatedAt(LocalDateTime.now());
                        }
                    }
                    return appointment;
                });
        lenient().when(appointmentSlotRepository.saveAndFlush(any(AppointmentSlot.class)))
                .thenAnswer(invocation -> {
                    AppointmentSlot slot = invocation.getArgument(0);
                    if (slot.getId() == null) {
                        slot.setId(UUID.randomUUID());
                    }
                    return slot;
                });
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void getAvailableSlotsReturnsOnlySlotsWithRemainingCapacity() {
        LocalDate date = LocalDate.now().plusDays(1);
        AppointmentSlot available = slot(date, 3, 1);
        AppointmentSlot full = slot(date, 1, 1);
        when(appointmentSlotRepository.findBySlotDateAndIsActiveTrueOrderByStartTimeAsc(date))
                .thenReturn(List.of(available, full));

        List<AvailableSlotResponse> responses = appointmentService.getAvailableSlots(date);

        assertThat(responses).hasSize(1);
        assertThat(responses.get(0).remainingCapacity()).isEqualTo(2);
    }

    @Test
    void getAvailableSlotsExcludesPastTimesForToday() {
        if (LocalTime.now().getHour() < 1) {
            return; // Skip test if running in the first hour of the day due to LocalTime wrap-around
        }
        LocalDate date = LocalDate.now();
        AppointmentSlot past = slot(date, 3, 0);
        past.setStartTime(LocalTime.now().minusHours(1));
        past.setEndTime(LocalTime.now().minusMinutes(30));
        when(appointmentSlotRepository.findBySlotDateAndIsActiveTrueOrderByStartTimeAsc(date))
                .thenReturn(List.of(past));

        assertThat(appointmentService.getAvailableSlots(date)).isEmpty();
    }

    @Test
    void getAvailableSlotsIncludesOngoingSlotsForToday() {
        LocalDate date = LocalDate.now();
        AppointmentSlot ongoing = slot(date, 3, 0);
        ongoing.setStartTime(LocalTime.MIN);
        ongoing.setEndTime(LocalTime.MAX);
        when(appointmentSlotRepository.findBySlotDateAndIsActiveTrueOrderByStartTimeAsc(date))
                .thenReturn(List.of(ongoing));

        List<AvailableSlotResponse> responses = appointmentService.getAvailableSlots(date);

        assertThat(responses).hasSize(1);
        assertThat(responses.get(0).id()).isEqualTo(ongoing.getId());
    }

    @Test
    void bookAppointmentIncrementsSlotAndSnapshotsCurrentFavoriteStock() {
        User customer = authenticate(Role.CUSTOMER);
        AppointmentSlot slot = slot(LocalDate.now().plusDays(1), 2, 0);
        ProductVariant inStockVariant = variant(4);
        ProductVariant outOfStockVariant = variant(0);
        when(appointmentSlotRepository.findByIdAndIsActiveTrue(slot.getId())).thenReturn(Optional.of(slot));
        when(appointmentRepository.existsByCustomerIdAndAppointmentDateAndStatusIn(
                customer.getId(), slot.getSlotDate(),
                List.of(AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED)))
                .thenReturn(false);
        when(favoriteRepository.findByCustomerId(customer.getId(), Pageable.unpaged()))
                .thenReturn(new PageImpl<>(List.of(
                        favorite(customer, inStockVariant),
                        favorite(customer, outOfStockVariant))));

        AppointmentResponse response =
                appointmentService.bookAppointment(new BookAppointmentRequest(slot.getId(), LocalTime.of(10, 0), LocalTime.of(10, 30), "Show me favorites"));

        assertThat(slot.getBookedCount()).isEqualTo(1);
        assertThat(response.customerId()).isEqualTo(customer.getId());
        assertThat(response.status()).isEqualTo(AppointmentStatus.PENDING);
        assertThat(response.favoriteSnapshots())
                .extracting(snapshot -> snapshot.quantityAtBooking())
                .containsExactly(4, 0);
        assertThat(response.favoriteSnapshots())
                .extracting(snapshot -> snapshot.inStockAtBooking())
                .containsExactly(true, false);

        ArgumentCaptor<Appointment> appointmentCaptor = ArgumentCaptor.forClass(Appointment.class);
        verify(appointmentRepository).saveAndFlush(appointmentCaptor.capture());
        assertThat(appointmentCaptor.getValue().getFavoriteSnapshots())
                .allSatisfy(snapshot -> assertThat(snapshot.getAppointment()).isSameAs(appointmentCaptor.getValue()));
        verify(appointmentSlotRepository).save(slot);
        verify(notificationService).sendAppointmentConfirmation(response.id());
        verify(notificationService).scheduleAppointmentReminder(response.id());
        verify(notificationService).scheduleStockStatusReminder(response.id());
    }

    @Test
    void bookAppointmentStillSucceedsWhenNotificationSetupFails() {
        User customer = authenticate(Role.CUSTOMER);
        AppointmentSlot slot = slot(LocalDate.now().plusDays(1), 2, 0);
        when(appointmentSlotRepository.findByIdAndIsActiveTrue(slot.getId())).thenReturn(Optional.of(slot));
        when(appointmentRepository.existsByCustomerIdAndAppointmentDateAndStatusIn(
                customer.getId(), slot.getSlotDate(),
                List.of(AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED)))
                .thenReturn(false);
        when(favoriteRepository.findByCustomerId(customer.getId(), Pageable.unpaged()))
                .thenReturn(Page.empty());
        doThrow(new IllegalStateException("Notification setup unavailable"))
                .when(notificationService)
                .sendAppointmentConfirmation(any(UUID.class));

        AppointmentResponse response =
                appointmentService.bookAppointment(new BookAppointmentRequest(slot.getId(), LocalTime.of(10, 0), LocalTime.of(10, 30), null));

        assertThat(response.status()).isEqualTo(AppointmentStatus.PENDING);
        verify(appointmentRepository).saveAndFlush(any(Appointment.class));
        verify(notificationService).scheduleAppointmentReminder(response.id());
        verify(notificationService).scheduleStockStatusReminder(response.id());
    }

    @Test
    void bookAppointmentRejectsFullSlot() {
        authenticate(Role.CUSTOMER);
        AppointmentSlot slot = slot(LocalDate.now().plusDays(1), 1, 1);
        when(appointmentSlotRepository.findByIdAndIsActiveTrue(slot.getId())).thenReturn(Optional.of(slot));

        assertThatThrownBy(() ->
                appointmentService.bookAppointment(new BookAppointmentRequest(slot.getId(), LocalTime.of(10, 0), LocalTime.of(10, 30), null)))
                .isInstanceOf(ConflictException.class)
                .hasMessage("Appointment slot is full");

        verify(appointmentRepository, never()).saveAndFlush(any(Appointment.class));
        verify(appointmentSlotRepository, never()).save(any(AppointmentSlot.class));
    }

    @Test
    void bookAppointmentRejectsSecondBookedAppointmentOnSameDate() {
        User customer = authenticate(Role.CUSTOMER);
        AppointmentSlot slot = slot(LocalDate.now().plusDays(1), 2, 0);
        when(appointmentSlotRepository.findByIdAndIsActiveTrue(slot.getId())).thenReturn(Optional.of(slot));
        when(appointmentRepository.existsByCustomerIdAndAppointmentDateAndStatusIn(
                customer.getId(), slot.getSlotDate(),
                List.of(AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED)))
                .thenReturn(true);

        assertThatThrownBy(() ->
                appointmentService.bookAppointment(new BookAppointmentRequest(slot.getId(), LocalTime.of(10, 0), LocalTime.of(10, 30), null)))
                .isInstanceOf(ConflictException.class)
                .hasMessage("Customer already has a booked appointment on this date");

        verify(favoriteRepository, never()).findByCustomerId(any(UUID.class), any(Pageable.class));
    }

    @Test
    void getMyAppointmentsUsesOnlyAuthenticatedCustomerId() {
        User customer = authenticate(Role.CUSTOMER);
        PageRequest pageable = PageRequest.of(0, 10);
        Appointment appointment = appointment(customer, slot(LocalDate.now().plusDays(1), 2, 1));
        when(appointmentRepository.findByCustomerId(customer.getId(), pageable))
                .thenReturn(new PageImpl<>(List.of(appointment), pageable, 1));

        AppointmentResponse response = appointmentService.getMyAppointments(pageable).getContent().get(0);

        assertThat(response.customerId()).isEqualTo(customer.getId());
        verify(appointmentRepository).findByCustomerId(customer.getId(), pageable);
    }

    @Test
    void cancelAppointmentMarksBookedAppointmentAndDecrementsSlot() {
        User customer = authenticate(Role.CUSTOMER);
        AppointmentSlot slot = slot(LocalDate.now().plusDays(1), 2, 1);
        Appointment appointment = appointment(customer, slot);
        when(appointmentRepository.findByIdAndCustomerId(appointment.getId(), customer.getId()))
                .thenReturn(Optional.of(appointment));
        when(appointmentSlotRepository.findByIdForUpdate(slot.getId())).thenReturn(Optional.of(slot));

        AppointmentResponse response = appointmentService.cancelAppointment(appointment.getId());

        assertThat(response.status()).isEqualTo(AppointmentStatus.CANCELLED);
        assertThat(slot.getBookedCount()).isZero();
        verify(appointmentSlotRepository).save(slot);
        verify(appointmentRepository).saveAndFlush(appointment);
        verify(notificationService).skipPendingAppointmentReminders(appointment.getId());
        verify(appointmentRepository, never()).delete(any(Appointment.class));
    }

    @Test
    void cancelAppointmentReturnsAlreadyCancelledAppointmentWithoutChangingSlot() {
        User customer = authenticate(Role.CUSTOMER);
        Appointment appointment = appointment(customer, slot(LocalDate.now().plusDays(1), 2, 0));
        appointment.setStatus(AppointmentStatus.CANCELLED);
        when(appointmentRepository.findByIdAndCustomerId(appointment.getId(), customer.getId()))
                .thenReturn(Optional.of(appointment));

        AppointmentResponse response = appointmentService.cancelAppointment(appointment.getId());

        assertThat(response.status()).isEqualTo(AppointmentStatus.CANCELLED);
        verify(appointmentSlotRepository, never()).findByIdForUpdate(any(UUID.class));
        verify(appointmentRepository, never()).saveAndFlush(any(Appointment.class));
        verify(notificationService, never()).skipPendingAppointmentReminders(any(UUID.class));
    }

    @Test
    void adminCompletingAppointmentSkipsPendingReminders() {
        User customer = User.builder()
                .id(UUID.randomUUID())
                .email("customer@example.com")
                .passwordHash("hash")
                .role(Role.CUSTOMER)
                .isActive(true)
                .build();
        Appointment appointment = appointment(customer, slot(LocalDate.now(), 2, 1));
        appointment.setStatus(AppointmentStatus.CONFIRMED);
        authenticate(Role.OWNER);
        when(appointmentRepository.findById(appointment.getId())).thenReturn(Optional.of(appointment));

        com.hellospring.appointment.dto.AdminAppointmentResponse response =
                appointmentService.updateAppointmentStatus(
                        appointment.getId(),
                        new com.hellospring.appointment.dto.UpdateAppointmentStatusRequest(AppointmentStatus.COMPLETED));

        assertThat(response.status()).isEqualTo(AppointmentStatus.COMPLETED);
        verify(notificationService).skipPendingAppointmentReminders(appointment.getId());
        verify(appointmentRepository).saveAndFlush(appointment);
    }

    @Test
    void customerOperationsRejectStockManager() {
        authenticate(Role.STOCK_MANAGER);

        assertThatThrownBy(() -> appointmentService.getMyAppointments(Pageable.unpaged()))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessage("Access denied");
    }

    @Test
    void createAppointmentSlotUsesAuthenticatedOwner() {
        User owner = authenticate(Role.OWNER);
        CreateAppointmentSlotRequest request = new CreateAppointmentSlotRequest(
                LocalDate.now().plusDays(2),
                LocalTime.of(10, 0),
                LocalTime.of(10, 30),
                3);
        when(appointmentSlotRepository.existsBySlotDateAndStartTimeAndEndTime(
                request.slotDate(), request.startTime(), request.endTime()))
                .thenReturn(false);

        AvailableSlotResponse response = appointmentService.createAppointmentSlot(request);

        assertThat(response.capacity()).isEqualTo(3);
        assertThat(response.bookedCount()).isZero();
        ArgumentCaptor<AppointmentSlot> slotCaptor = ArgumentCaptor.forClass(AppointmentSlot.class);
        verify(appointmentSlotRepository).saveAndFlush(slotCaptor.capture());
        assertThat(slotCaptor.getValue().getCreatedBy()).isEqualTo(owner.getId());
    }

    @Test
    void createAppointmentSlotAllowsCurrentDateWhenEndTimeHasNotPassed() {
        authenticate(Role.OWNER);
        CreateAppointmentSlotRequest request = new CreateAppointmentSlotRequest(
                LocalDate.now(),
                LocalTime.MIN,
                LocalTime.MAX,
                3);
        when(appointmentSlotRepository.existsBySlotDateAndStartTimeAndEndTime(
                request.slotDate(), request.startTime(), request.endTime()))
                .thenReturn(false);

        AvailableSlotResponse response = appointmentService.createAppointmentSlot(request);

        assertThat(response.slotDate()).isEqualTo(LocalDate.now());
        verify(appointmentSlotRepository).saveAndFlush(any(AppointmentSlot.class));
    }

    @Test
    void createAppointmentSlotRejectsCurrentDateWhenEndTimeHasPassed() {
        if (LocalTime.now().isBefore(LocalTime.of(0, 2))) {
            return; // Skip near midnight because there may not be a stable elapsed minute yet.
        }
        authenticate(Role.OWNER);
        CreateAppointmentSlotRequest request = new CreateAppointmentSlotRequest(
                LocalDate.now(),
                LocalTime.MIN,
                LocalTime.now().minusMinutes(1),
                3);

        assertThatThrownBy(() -> appointmentService.createAppointmentSlot(request))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Appointment slot is in the past");

        verify(appointmentSlotRepository, never()).saveAndFlush(any(AppointmentSlot.class));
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

    private AppointmentSlot slot(LocalDate date, int capacity, int bookedCount) {
        return AppointmentSlot.builder()
                .id(UUID.randomUUID())
                .slotDate(date)
                .startTime(LocalTime.of(10, 0))
                .endTime(LocalTime.of(10, 30))
                .capacity(capacity)
                .bookedCount(bookedCount)
                .isActive(true)
                .build();
    }

    private Appointment appointment(User customer, AppointmentSlot slot) {
        return Appointment.builder()
                .id(UUID.randomUUID())
                .customer(customer)
                .appointmentSlot(slot)
                .appointmentDate(slot.getSlotDate())
                .startTime(slot.getStartTime())
                .endTime(slot.getEndTime())
                .status(AppointmentStatus.PENDING)
                .favoriteSnapshots(List.of())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
    }

    private Favorite favorite(User customer, ProductVariant variant) {
        return Favorite.builder()
                .id(UUID.randomUUID())
                .customer(customer)
                .variant(variant)
                .source(FavoriteSource.WEB)
                .build();
    }

    private ProductVariant variant(int availableQuantity) {
        Product product = Product.builder()
                .id(UUID.randomUUID())
                .name("Spring Dress")
                .build();
        return ProductVariant.builder()
                .id(UUID.randomUUID())
                .product(product)
                .sku("HS-" + UUID.randomUUID())
                .size("M")
                .color("Blue")
                .price(new BigDecimal("49.99"))
                .availableQuantity(availableQuantity)
                .damagedQuantity(0)
                .reservedQuantity(0)
                .lowStockThreshold(2)
                .isActive(true)
                .build();
    }
}
