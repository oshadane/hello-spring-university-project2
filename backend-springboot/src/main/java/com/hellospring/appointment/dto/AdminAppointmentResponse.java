package com.hellospring.appointment.dto;

import com.hellospring.appointment.entity.AppointmentStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.UUID;

public record AdminAppointmentResponse(
        UUID id,
        UUID customerId,
        String customerName,
        String customerEmail,
        LocalDate appointmentDate,
        LocalTime startTime,
        LocalTime endTime,
        AppointmentStatus status,
        String notes,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
