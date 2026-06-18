package com.hellospring.image_search.repository;

import com.hellospring.image_search.entity.ImageSearchLog;
import com.hellospring.image_search.entity.ImageSearchStatus;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ImageSearchLogRepository extends JpaRepository<ImageSearchLog, UUID> {

    long countByStatus(ImageSearchStatus status);

    Page<ImageSearchLog> findByCustomerId(UUID customerId, Pageable pageable);

    Page<ImageSearchLog> findByGuestSessionId(String guestSessionId, Pageable pageable);

    Page<ImageSearchLog> findByStatus(ImageSearchStatus status, Pageable pageable);

    Page<ImageSearchLog> findByPredictedLabelContainingIgnoreCase(String predictedLabel, Pageable pageable);
}
