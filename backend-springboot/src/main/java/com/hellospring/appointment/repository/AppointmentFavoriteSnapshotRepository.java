package com.hellospring.appointment.repository;

import com.hellospring.appointment.entity.AppointmentFavoriteSnapshot;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AppointmentFavoriteSnapshotRepository extends JpaRepository<AppointmentFavoriteSnapshot, UUID> {

    List<AppointmentFavoriteSnapshot> findByAppointmentId(UUID appointmentId);
}
