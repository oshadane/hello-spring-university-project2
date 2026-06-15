package com.hellospring.appointment.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record BookAppointmentRequest(
        @NotNull
        UUID appointmentSlotId,

        @Size(max = 1000)
        String notes
) {
}
