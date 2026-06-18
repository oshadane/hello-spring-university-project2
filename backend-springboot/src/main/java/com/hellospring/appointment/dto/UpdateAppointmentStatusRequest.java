package com.hellospring.appointment.dto;

import com.hellospring.appointment.entity.AppointmentStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateAppointmentStatusRequest(
        @NotNull(message = "Status is required")
        AppointmentStatus status
) {
}
