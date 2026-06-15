package com.hellospring.qr.repository;

import com.hellospring.qr.entity.QrCode;
import com.hellospring.qr.entity.QrCodeStatus;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QrCodeRepository extends JpaRepository<QrCode, UUID> {

    Optional<QrCode> findByPublicToken(String publicToken);

    Optional<QrCode> findByVariantIdAndStatus(UUID variantId, QrCodeStatus status);

    List<QrCode> findByVariantId(UUID variantId);

    boolean existsByPublicToken(String publicToken);
}
