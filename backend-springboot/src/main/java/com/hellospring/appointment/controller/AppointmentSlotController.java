package com.hellospring.appointment.controller;

import com.hellospring.appointment.dto.AvailableSlotResponse;
import com.hellospring.appointment.dto.CreateAppointmentSlotRequest;
import com.hellospring.appointment.service.AppointmentService;
import com.hellospring.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/appointment-slots")
@RequiredArgsConstructor
@PreAuthorize("hasRole('OWNER')")
public class AppointmentSlotController {

    private final AppointmentService appointmentService;

    @PostMapping
    public ResponseEntity<ApiResponse<AvailableSlotResponse>> createAppointmentSlot(
            @Valid @RequestBody CreateAppointmentSlotRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Appointment slot created successfully",
                        appointmentService.createAppointmentSlot(request)));
    }
}
