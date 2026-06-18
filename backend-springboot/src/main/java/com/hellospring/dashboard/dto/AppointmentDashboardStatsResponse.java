package com.hellospring.dashboard.dto;

public record AppointmentDashboardStatsResponse(
        long totalAppointments,
        long pendingAppointments,
        long confirmedAppointments,
        long rejectedAppointments,
        long cancelledAppointments,
        long completedAppointments,
        long noShowAppointments,
        long todayAppointments,
        long upcomingAppointments,
        long availableSlotsToday
) {
}
