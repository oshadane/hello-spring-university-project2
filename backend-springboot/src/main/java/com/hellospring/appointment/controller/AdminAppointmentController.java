package com.hellospring.appointment.controller;

import com.hellospring.appointment.dto.AdminAppointmentResponse;
import com.hellospring.appointment.dto.UpdateAppointmentStatusRequest;
import com.hellospring.appointment.service.AppointmentService;
import com.hellospring.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/admin/appointments")
@RequiredArgsConstructor
@PreAuthorize("hasRole('OWNER')")
public class AdminAppointmentController {

    private final AppointmentService appointmentService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<AdminAppointmentResponse>>> getAllAppointments(Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(
                "Appointments retrieved successfully",
                appointmentService.getAllAppointmentsForAdmin(pageable)
        ));
    }

    @PutMapping("/{appointmentId}/status")
    public ResponseEntity<ApiResponse<AdminAppointmentResponse>> updateAppointmentStatus(
            @PathVariable UUID appointmentId,
            @Valid @RequestBody UpdateAppointmentStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                "Appointment status updated successfully",
                appointmentService.updateAppointmentStatus(appointmentId, request)
        ));
    }
}
