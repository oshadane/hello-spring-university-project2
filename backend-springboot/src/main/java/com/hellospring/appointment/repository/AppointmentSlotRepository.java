package com.hellospring.appointment.repository;

import com.hellospring.appointment.entity.AppointmentSlot;
import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AppointmentSlotRepository extends JpaRepository<AppointmentSlot, UUID> {

    @Query("""
            select count(slot)
            from AppointmentSlot slot
            where slot.slotDate = :slotDate
              and slot.isActive = true
              and slot.bookedCount < slot.capacity
            """)
    long countAvailableSlotsByDate(@Param("slotDate") LocalDate slotDate);

    List<AppointmentSlot> findBySlotDateAndIsActiveTrueOrderByStartTimeAsc(LocalDate slotDate);

    List<AppointmentSlot> findBySlotDateGreaterThanEqualAndIsActiveTrueOrderBySlotDateAscStartTimeAsc(LocalDate slotDate);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<AppointmentSlot> findByIdAndIsActiveTrue(UUID id);

    boolean existsBySlotDateAndStartTimeAndEndTime(LocalDate slotDate, LocalTime startTime, LocalTime endTime);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select slot from AppointmentSlot slot where slot.id = :id")
    Optional<AppointmentSlot> findByIdForUpdate(@Param("id") UUID id);
}
