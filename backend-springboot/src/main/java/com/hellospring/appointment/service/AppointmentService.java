package com.hellospring.appointment.service;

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
import com.hellospring.common.exception.ResourceNotFoundException;
import com.hellospring.common.exception.UnauthorizedException;
import com.hellospring.favorite.entity.Favorite;
import com.hellospring.favorite.repository.FavoriteRepository;
import com.hellospring.notification.service.NotificationService;
import com.hellospring.product.entity.ProductVariant;
import com.hellospring.user.entity.Role;
import com.hellospring.user.entity.User;
import com.hellospring.user.repository.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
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
@Slf4j
public class AppointmentService {

    private static final String APPOINTMENT_NOT_FOUND_MESSAGE = "Appointment not found";
    private static final String SLOT_NOT_FOUND_MESSAGE = "Active appointment slot not found";
    private static final String AUTHENTICATED_USER_NOT_FOUND_MESSAGE = "Authenticated user not found";

    private final AppointmentRepository appointmentRepository;
    private final AppointmentSlotRepository appointmentSlotRepository;
    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;
    private final AppointmentMapper appointmentMapper;
    private final NotificationService notificationService;

    @Transactional(readOnly = true)
    public List<AvailableSlotResponse> getAvailableSlots(@NotNull LocalDate date) {
        validateDateNotPast(date);

        return appointmentSlotRepository.findBySlotDateAndIsActiveTrueOrderByStartTimeAsc(date).stream()
                .filter(this::hasRemainingCapacity)
                .filter(this::isSlotInFuture)
                .map(appointmentMapper::toAvailableSlotResponse)
                .toList();
    }

    @Transactional
    public AppointmentResponse bookAppointment(@Valid BookAppointmentRequest request) {
        User customer = getCurrentCustomer();
        AppointmentSlot slot = appointmentSlotRepository.findByIdAndIsActiveTrue(request.appointmentSlotId())
                .orElseThrow(() -> new ResourceNotFoundException(SLOT_NOT_FOUND_MESSAGE));

        validateBookableSlot(slot);
        if (appointmentRepository.existsByCustomerIdAndAppointmentDateAndStatus(
                customer.getId(), slot.getSlotDate(), AppointmentStatus.BOOKED)) {
            throw new ConflictException("Customer already has a booked appointment on this date");
        }

        Appointment appointment = Appointment.builder()
                .customer(customer)
                .appointmentSlot(slot)
                .appointmentDate(slot.getSlotDate())
                .startTime(slot.getStartTime())
                .endTime(slot.getEndTime())
                .status(AppointmentStatus.BOOKED)
                .notes(request.notes())
                .build();

        List<Favorite> favorites = favoriteRepository.findByCustomerId(customer.getId(), Pageable.unpaged())
                .getContent();
        favorites.stream()
                .map(Favorite::getVariant)
                .filter(java.util.Objects::nonNull)
                .map(this::createSnapshot)
                .forEach(appointment::addFavoriteSnapshot);

        slot.setBookedCount(slot.getBookedCount() + 1);
        appointmentSlotRepository.save(slot);

        Appointment savedAppointment = appointmentRepository.saveAndFlush(appointment);
        initializeNotifications(savedAppointment.getId());
        return appointmentMapper.toAppointmentResponse(savedAppointment);
    }

    @Transactional(readOnly = true)
    public Page<AppointmentResponse> getMyAppointments(Pageable pageable) {
        User customer = getCurrentCustomer();
        return appointmentRepository.findByCustomerId(customer.getId(), pageable)
                .map(appointmentMapper::toAppointmentResponse);
    }

    @Transactional
    public AppointmentResponse cancelAppointment(UUID appointmentId) {
        User customer = getCurrentCustomer();
        Appointment appointment = appointmentRepository.findByIdAndCustomerId(appointmentId, customer.getId())
                .orElseThrow(() -> new ResourceNotFoundException(APPOINTMENT_NOT_FOUND_MESSAGE));

        if (appointment.getStatus() == AppointmentStatus.CANCELLED) {
            return appointmentMapper.toAppointmentResponse(appointment);
        }
        if (appointment.getStatus() != AppointmentStatus.BOOKED) {
            throw new BadRequestException("Only booked appointments can be cancelled");
        }

        AppointmentSlot slot = appointment.getAppointmentSlot();
        if (slot != null) {
            AppointmentSlot lockedSlot = appointmentSlotRepository.findByIdForUpdate(slot.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Appointment slot not found"));
            if (lockedSlot.getBookedCount() > 0) {
                lockedSlot.setBookedCount(lockedSlot.getBookedCount() - 1);
                appointmentSlotRepository.save(lockedSlot);
            }
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        return appointmentMapper.toAppointmentResponse(appointmentRepository.saveAndFlush(appointment));
    }

    @Transactional
    public AvailableSlotResponse createAppointmentSlot(@Valid CreateAppointmentSlotRequest request) {
        User owner = getCurrentUser();
        if (owner.getRole() != Role.OWNER) {
            throw new AccessDeniedException("Access denied");
        }

        validateDateNotPast(request.slotDate());
        if (!request.endTime().isAfter(request.startTime())) {
            throw new BadRequestException("End time must be after start time");
        }
        if (LocalDateTime.of(request.slotDate(), request.startTime()).isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Appointment slot is in the past");
        }
        if (appointmentSlotRepository.existsBySlotDateAndStartTimeAndEndTime(
                request.slotDate(), request.startTime(), request.endTime())) {
            throw new ConflictException("Appointment slot already exists");
        }

        AppointmentSlot slot = AppointmentSlot.builder()
                .slotDate(request.slotDate())
                .startTime(request.startTime())
                .endTime(request.endTime())
                .capacity(request.capacity())
                .createdBy(owner.getId())
                .build();

        return appointmentMapper.toAvailableSlotResponse(appointmentSlotRepository.saveAndFlush(slot));
    }

    private AppointmentFavoriteSnapshot createSnapshot(ProductVariant variant) {
        int availableQuantity = variant.getAvailableQuantity() != null ? variant.getAvailableQuantity() : 0;
        return AppointmentFavoriteSnapshot.builder()
                .variant(variant)
                .quantityAtBooking(availableQuantity)
                .inStockAtBooking(availableQuantity > 0)
                .build();
    }

    private void initializeNotifications(UUID appointmentId) {
        runNotificationAction(
                appointmentId,
                "send appointment confirmation",
                () -> notificationService.sendAppointmentConfirmation(appointmentId));
        runNotificationAction(
                appointmentId,
                "schedule appointment reminder",
                () -> notificationService.scheduleAppointmentReminder(appointmentId));
        runNotificationAction(
                appointmentId,
                "schedule stock status reminder",
                () -> notificationService.scheduleStockStatusReminder(appointmentId));
    }

    private void runNotificationAction(UUID appointmentId, String action, Runnable notificationAction) {
        try {
            notificationAction.run();
        } catch (RuntimeException exception) {
            log.warn("Could not {} for appointment {}: {}", action, appointmentId, exception.getMessage());
        }
    }

    private void validateBookableSlot(AppointmentSlot slot) {
        if (!hasRemainingCapacity(slot)) {
            throw new ConflictException("Appointment slot is full");
        }

        if (!isSlotInFuture(slot)) {
            throw new BadRequestException("Appointment slot is in the past");
        }
    }

    private void validateDateNotPast(LocalDate date) {
        if (date == null) {
            throw new BadRequestException("Appointment date is required");
        }
        if (date.isBefore(LocalDate.now())) {
            throw new BadRequestException("Appointment date cannot be in the past");
        }
    }

    private boolean hasRemainingCapacity(AppointmentSlot slot) {
        return slot.getCapacity() != null
                && slot.getBookedCount() != null
                && slot.getBookedCount() < slot.getCapacity();
    }

    private boolean isSlotInFuture(AppointmentSlot slot) {
        return slot.getSlotDate() != null
                && slot.getStartTime() != null
                && !LocalDateTime.of(slot.getSlotDate(), slot.getStartTime()).isBefore(LocalDateTime.now());
    }

    private User getCurrentCustomer() {
        User user = getCurrentUser();
        if (user.getRole() != Role.CUSTOMER) {
            throw new AccessDeniedException("Access denied");
        }
        return user;
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new UnauthorizedException("Authentication required");
        }

        if (authentication.getPrincipal() instanceof CustomUserDetails userDetails) {
            return userRepository.findByIdAndIsActiveTrue(userDetails.getUserId())
                    .orElseThrow(() -> new UnauthorizedException(AUTHENTICATED_USER_NOT_FOUND_MESSAGE));
        }

        String email = authentication.getName();
        if (email == null || email.isBlank()) {
            throw new UnauthorizedException(AUTHENTICATED_USER_NOT_FOUND_MESSAGE);
        }
        return userRepository.findByEmailAndIsActiveTrue(email.trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new UnauthorizedException(AUTHENTICATED_USER_NOT_FOUND_MESSAGE));
    }
}
