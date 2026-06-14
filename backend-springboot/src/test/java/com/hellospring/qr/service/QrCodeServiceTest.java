package com.hellospring.qr.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hellospring.auth.security.CustomUserDetails;
import com.hellospring.common.exception.ResourceNotFoundException;
import com.hellospring.product.entity.ProductVariant;
import com.hellospring.product.repository.ProductVariantRepository;
import com.hellospring.qr.dto.QrCodeResponse;
import com.hellospring.qr.entity.QrCode;
import com.hellospring.qr.entity.QrCodeStatus;
import com.hellospring.qr.mapper.QrCodeMapper;
import com.hellospring.qr.repository.QrCodeRepository;
import com.hellospring.user.entity.Role;
import com.hellospring.user.entity.User;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

@ExtendWith(MockitoExtension.class)
class QrCodeServiceTest {

    @Mock
    private QrCodeRepository qrCodeRepository;

    @Mock
    private ProductVariantRepository productVariantRepository;

    private QrCodeService qrCodeService;

    @BeforeEach
    void setUp() {
        qrCodeService = new QrCodeService(qrCodeRepository, productVariantRepository, new QrCodeMapper());
        lenient().when(qrCodeRepository.saveAndFlush(any(QrCode.class)))
                .thenAnswer(invocation -> {
                    QrCode qrCode = invocation.getArgument(0);
                    if (qrCode.getId() == null) {
                        qrCode.setId(UUID.randomUUID());
                    }
                    if (qrCode.getCreatedAt() == null) {
                        qrCode.setCreatedAt(LocalDateTime.now());
                    }
                    return qrCode;
                });
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void generateQrCodeCreatesStableSkuUrlAndRecordsAuthenticatedUser() {
        UUID variantId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        ProductVariant variant = variant(variantId);
        authenticate(userId);
        when(productVariantRepository.findById(variantId)).thenReturn(Optional.of(variant));
        when(qrCodeRepository.findByVariantIdAndStatus(variantId, QrCodeStatus.ACTIVE))
                .thenReturn(Optional.empty());
        when(qrCodeRepository.existsByPublicToken(any(String.class))).thenReturn(false);

        QrCodeResponse response = qrCodeService.generateQrCode(variantId);

        assertThat(response.variantId()).isEqualTo(variantId);
        assertThat(response.sku()).isEqualTo("HS-DRS-0001-S-RED");
        assertThat(response.status()).isEqualTo(QrCodeStatus.ACTIVE);
        assertThat(response.generatedBy()).isEqualTo(userId);
        assertThat(response.qrContent())
                .startsWith("https://hello-spring.local/product/sku/HS-DRS-0001-S-RED?qr=")
                .doesNotContain("price", "quantity", "description");
    }

    @Test
    void generateQrCodeReturnsExistingActiveQrCode() {
        UUID variantId = UUID.randomUUID();
        ProductVariant variant = variant(variantId);
        QrCode existing = activeQrCode(variant);
        when(productVariantRepository.findById(variantId)).thenReturn(Optional.of(variant));
        when(qrCodeRepository.findByVariantIdAndStatus(variantId, QrCodeStatus.ACTIVE))
                .thenReturn(Optional.of(existing));

        QrCodeResponse response = qrCodeService.generateQrCode(variantId);

        assertThat(response.id()).isEqualTo(existing.getId());
        verify(qrCodeRepository, never()).saveAndFlush(any(QrCode.class));
    }

    @Test
    void generateQrCodeRejectsMissingVariant() {
        UUID variantId = UUID.randomUUID();
        when(productVariantRepository.findById(variantId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> qrCodeService.generateQrCode(variantId))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Product variant not found");
    }

    @Test
    void downloadQrCodeReturnsPngBytes() {
        UUID variantId = UUID.randomUUID();
        QrCode qrCode = activeQrCode(variant(variantId));
        when(qrCodeRepository.findByVariantIdAndStatus(variantId, QrCodeStatus.ACTIVE))
                .thenReturn(Optional.of(qrCode));

        byte[] png = qrCodeService.downloadQrCode(variantId);

        assertThat(png).startsWith((byte) 0x89, (byte) 0x50, (byte) 0x4E, (byte) 0x47);
        assertThat(png.length).isGreaterThan(100);
    }

    @Test
    void deactivateQrCodeMarksActiveQrAsDeactivated() {
        UUID variantId = UUID.randomUUID();
        QrCode qrCode = activeQrCode(variant(variantId));
        when(qrCodeRepository.findByVariantIdAndStatus(variantId, QrCodeStatus.ACTIVE))
                .thenReturn(Optional.of(qrCode));

        QrCodeResponse response = qrCodeService.deactivateQrCode(variantId);

        assertThat(response.status()).isEqualTo(QrCodeStatus.DEACTIVATED);
        verify(qrCodeRepository).saveAndFlush(qrCode);
    }

    private ProductVariant variant(UUID id) {
        return ProductVariant.builder()
                .id(id)
                .sku("HS-DRS-0001-S-RED")
                .availableQuantity(5)
                .damagedQuantity(0)
                .reservedQuantity(0)
                .lowStockThreshold(2)
                .isActive(true)
                .build();
    }

    private QrCode activeQrCode(ProductVariant variant) {
        String token = "abc123publictoken";
        return QrCode.builder()
                .id(UUID.randomUUID())
                .variant(variant)
                .publicToken(token)
                .qrContent("https://hello-spring.local/product/sku/" + variant.getSku() + "?qr=" + token)
                .status(QrCodeStatus.ACTIVE)
                .createdAt(LocalDateTime.now())
                .build();
    }

    private void authenticate(UUID userId) {
        User user = User.builder()
                .id(userId)
                .email("owner@example.com")
                .passwordHash("hash")
                .role(Role.OWNER)
                .isActive(true)
                .build();
        CustomUserDetails userDetails = new CustomUserDetails(user);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities()));
    }
}
