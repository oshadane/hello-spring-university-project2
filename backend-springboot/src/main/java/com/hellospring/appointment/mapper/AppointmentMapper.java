package com.hellospring.appointment.mapper;

import com.hellospring.appointment.dto.AppointmentFavoriteSnapshotResponse;
import com.hellospring.appointment.dto.AppointmentResponse;
import com.hellospring.appointment.dto.AvailableSlotResponse;
import com.hellospring.appointment.entity.Appointment;
import com.hellospring.appointment.entity.AppointmentFavoriteSnapshot;
import com.hellospring.appointment.entity.AppointmentSlot;
import com.hellospring.product.entity.Product;
import com.hellospring.product.entity.ProductVariant;
import java.util.List;
import java.util.Objects;
import org.springframework.stereotype.Component;

@Component
public class AppointmentMapper {

    public AvailableSlotResponse toAvailableSlotResponse(AppointmentSlot slot) {
        if (slot == null) {
            return null;
        }

        int capacity = slot.getCapacity() != null ? slot.getCapacity() : 0;
        int bookedCount = slot.getBookedCount() != null ? slot.getBookedCount() : 0;

        return new AvailableSlotResponse(
                slot.getId(),
                slot.getSlotDate(),
                slot.getStartTime(),
                slot.getEndTime(),
                slot.getCapacity(),
                slot.getBookedCount(),
                Math.max(0, capacity - bookedCount),
                slot.getIsActive());
    }

    public AppointmentFavoriteSnapshotResponse toSnapshotResponse(AppointmentFavoriteSnapshot snapshot) {
        if (snapshot == null) {
            return null;
        }

        ProductVariant variant = snapshot.getVariant();
        Product product = variant != null ? variant.getProduct() : null;

        return new AppointmentFavoriteSnapshotResponse(
                snapshot.getId(),
                variant != null ? variant.getId() : null,
                variant != null ? variant.getSku() : null,
                product != null ? product.getName() : null,
                variant != null ? variant.getSize() : null,
                variant != null ? variant.getColor() : null,
                snapshot.getQuantityAtBooking(),
                snapshot.getInStockAtBooking(),
                snapshot.getCreatedAt());
    }

    public AppointmentResponse toAppointmentResponse(Appointment appointment) {
        if (appointment == null) {
            return null;
        }

        List<AppointmentFavoriteSnapshotResponse> snapshots = appointment.getFavoriteSnapshots() == null
                ? List.of()
                : appointment.getFavoriteSnapshots().stream()
                        .filter(Objects::nonNull)
                        .map(this::toSnapshotResponse)
                        .toList();

        return new AppointmentResponse(
                appointment.getId(),
                appointment.getCustomer() != null ? appointment.getCustomer().getId() : null,
                appointment.getAppointmentSlot() != null ? appointment.getAppointmentSlot().getId() : null,
                appointment.getAppointmentDate(),
                appointment.getStartTime(),
                appointment.getEndTime(),
                appointment.getStatus(),
                appointment.getNotes(),
                snapshots,
                appointment.getCreatedAt(),
                appointment.getUpdatedAt());
    }

    public com.hellospring.appointment.dto.AdminAppointmentResponse toAdminAppointmentResponse(Appointment appointment) {
        if (appointment == null) {
            return null;
        }
        
        com.hellospring.user.entity.User customer = appointment.getCustomer();
        String customerName = null;
        String customerEmail = null;
        if (customer != null) {
            customerName = customer.getFullName();
            customerEmail = customer.getEmail();
        }

        return new com.hellospring.appointment.dto.AdminAppointmentResponse(
                appointment.getId(),
                customer != null ? customer.getId() : null,
                customerName,
                customerEmail,
                appointment.getAppointmentDate(),
                appointment.getStartTime(),
                appointment.getEndTime(),
                appointment.getStatus(),
                appointment.getNotes(),
                appointment.getCreatedAt(),
                appointment.getUpdatedAt()
        );
    }
}
