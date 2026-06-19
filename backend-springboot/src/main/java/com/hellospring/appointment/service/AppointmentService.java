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
    public List<AvailableSlotResponse> getAvailableSlots(LocalDate date) {
        if (date != null) {
            validateDateNotPast(date);
            return appointmentSlotRepository.findBySlotDateAndIsActiveTrueOrderByStartTimeAsc(date).stream()
                    .filter(this::hasRemainingCapacity)
                    .filter(this::isSlotStillOpen)
                    .map(appointmentMapper::toAvailableSlotResponse)
                    .toList();
        } else {
            return appointmentSlotRepository.findBySlotDateGreaterThanEqualAndIsActiveTrueOrderBySlotDateAscStartTimeAsc(LocalDate.now()).stream()
                    .filter(this::hasRemainingCapacity)
                    .filter(this::isSlotStillOpen)
                    .map(appointmentMapper::toAvailableSlotResponse)
                    .toList();
        }
    }

    @Transactional
    public AppointmentResponse bookAppointment(@Valid BookAppointmentRequest request) {
        User customer = getCurrentCustomer();
        AppointmentSlot slot = appointmentSlotRepository.findByIdAndIsActiveTrue(request.appointmentSlotId())
                .orElseThrow(() -> new ResourceNotFoundException(SLOT_NOT_FOUND_MESSAGE));

        validateBookableSlot(slot);

        if (request.startTime().isBefore(slot.getStartTime()) || request.endTime().isAfter(slot.getEndTime())) {
            throw new BadRequestException("Requested time falls outside the available slot hours");
        }
        if (!request.endTime().isAfter(request.startTime())) {
            throw new BadRequestException("End time must be after start time");
        }
        if (LocalDateTime.of(slot.getSlotDate(), request.startTime()).isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Appointment time is in the past");
        }

        if (appointmentRepository.existsByCustomerIdAndAppointmentDateAndStatusIn(
                customer.getId(), slot.getSlotDate(),
                List.of(AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED))) {
            throw new ConflictException("Customer already has a booked appointment on this date");
        }

        Appointment appointment = Appointment.builder()
                .customer(customer)
                .appointmentSlot(slot)
                .appointmentDate(slot.getSlotDate())
                .startTime(request.startTime())
                .endTime(request.endTime())
                .status(AppointmentStatus.PENDING)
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
        if (appointment.getStatus() != AppointmentStatus.PENDING
                && appointment.getStatus() != AppointmentStatus.CONFIRMED
                && appointment.getStatus() != AppointmentStatus.REJECTED) {
            throw new BadRequestException("Only pending, confirmed, or rejected appointments can be cancelled");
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
        notificationService.skipPendingAppointmentReminders(appointment.getId());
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
        if (!LocalDateTime.of(request.slotDate(), request.endTime()).isAfter(LocalDateTime.now())) {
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

    @Transactional(readOnly = true)
    public Page<com.hellospring.appointment.dto.AdminAppointmentResponse> getAllAppointmentsForAdmin(Pageable pageable) {
        User owner = getCurrentUser();
        if (owner.getRole() != Role.OWNER) {
            throw new AccessDeniedException("Access denied");
        }
        return appointmentRepository.findAllByOrderByAppointmentDateDescStartTimeDesc(pageable)
                .map(appointmentMapper::toAdminAppointmentResponse);
    }

    @Transactional
    public com.hellospring.appointment.dto.AdminAppointmentResponse updateAppointmentStatus(UUID appointmentId, com.hellospring.appointment.dto.UpdateAppointmentStatusRequest request) {
        User owner = getCurrentUser();
        if (owner.getRole() != Role.OWNER) {
            throw new AccessDeniedException("Access denied");
        }
        
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException(APPOINTMENT_NOT_FOUND_MESSAGE));

        AppointmentStatus currentStatus = appointment.getStatus();
        AppointmentStatus targetStatus = request.status();

        validateAdminStatusTransition(currentStatus, targetStatus);

        // Release slot capacity when rejecting or cancelling
        if ((targetStatus == AppointmentStatus.REJECTED || targetStatus == AppointmentStatus.CANCELLED)
                && currentStatus != AppointmentStatus.REJECTED && currentStatus != AppointmentStatus.CANCELLED) {
            releaseSlotCapacity(appointment);
        }
        
        appointment.setStatus(targetStatus);
        if (shouldSkipPendingReminders(targetStatus)) {
            notificationService.skipPendingAppointmentReminders(appointment.getId());
        }
        return appointmentMapper.toAdminAppointmentResponse(appointmentRepository.saveAndFlush(appointment));
    }

    private void validateAdminStatusTransition(AppointmentStatus current, AppointmentStatus target) {
        boolean valid = switch (current) {
            case PENDING -> target == AppointmentStatus.CONFIRMED
                    || target == AppointmentStatus.REJECTED
                    || target == AppointmentStatus.CANCELLED;
            case CONFIRMED -> target == AppointmentStatus.COMPLETED
                    || target == AppointmentStatus.NO_SHOW
                    || target == AppointmentStatus.CANCELLED;
            default -> false;
        };

        if (!valid) {
            throw new BadRequestException(
                    String.format("Cannot transition appointment from %s to %s", current, target));
        }
    }

    private void releaseSlotCapacity(Appointment appointment) {
        AppointmentSlot slot = appointment.getAppointmentSlot();
        if (slot != null) {
            AppointmentSlot lockedSlot = appointmentSlotRepository.findByIdForUpdate(slot.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Appointment slot not found"));
            if (lockedSlot.getBookedCount() > 0) {
                lockedSlot.setBookedCount(lockedSlot.getBookedCount() - 1);
                appointmentSlotRepository.save(lockedSlot);
            }
        }
    }

    private boolean shouldSkipPendingReminders(AppointmentStatus status) {
        return status == AppointmentStatus.COMPLETED
                || status == AppointmentStatus.CANCELLED
                || status == AppointmentStatus.REJECTED
                || status == AppointmentStatus.NO_SHOW;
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

        if (!isSlotStillOpen(slot)) {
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

    private boolean isSlotStillOpen(AppointmentSlot slot) {
        return slot.getSlotDate() != null
                && slot.getEndTime() != null
                && LocalDateTime.of(slot.getSlotDate(), slot.getEndTime()).isAfter(LocalDateTime.now());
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
