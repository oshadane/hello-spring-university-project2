package com.hellospring.appointment.repository;

import com.hellospring.appointment.entity.Appointment;
import com.hellospring.appointment.entity.AppointmentStatus;
import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.util.Collection;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

public interface AppointmentRepository extends JpaRepository<Appointment, UUID> {

    long countByStatus(AppointmentStatus status);

    long countByAppointmentDate(LocalDate appointmentDate);

    long countByAppointmentDateGreaterThanEqualAndStatus(
            LocalDate appointmentDate,
            AppointmentStatus status);

    Page<Appointment> findByCustomerId(UUID customerId, Pageable pageable);

    Page<Appointment> findAllByOrderByAppointmentDateDescStartTimeDesc(Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Appointment> findByIdAndCustomerId(UUID id, UUID customerId);

    boolean existsByCustomerIdAndAppointmentDateAndStatusIn(
            UUID customerId,
            LocalDate appointmentDate,
            Collection<AppointmentStatus> statuses);
}

