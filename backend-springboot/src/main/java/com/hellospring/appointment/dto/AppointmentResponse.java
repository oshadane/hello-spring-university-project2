package com.hellospring.appointment.dto;

import com.hellospring.appointment.entity.AppointmentStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

public record AppointmentResponse(
        UUID id,
        UUID customerId,
        UUID appointmentSlotId,
        LocalDate appointmentDate,
        LocalTime startTime,
        LocalTime endTime,
        AppointmentStatus status,
        String notes,
        List<AppointmentFavoriteSnapshotResponse> favoriteSnapshots,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
