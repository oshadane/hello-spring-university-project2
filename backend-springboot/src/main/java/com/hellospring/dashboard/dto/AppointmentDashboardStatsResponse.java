package com.hellospring.dashboard.dto;

public record AppointmentDashboardStatsResponse(
        long totalAppointments,
        long bookedAppointments,
        long cancelledAppointments,
        long completedAppointments,
        long noShowAppointments,
        long todayAppointments,
        long upcomingAppointments,
        long availableSlotsToday
) {
}
