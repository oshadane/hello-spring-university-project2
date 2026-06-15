package com.hellospring.qr.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.hellospring.auth.security.CustomUserDetails;
import com.hellospring.common.exception.ResourceNotFoundException;
import com.hellospring.product.entity.ProductVariant;
import com.hellospring.product.repository.ProductVariantRepository;
import com.hellospring.qr.dto.QrCodeResponse;
import com.hellospring.qr.entity.QrCode;
import com.hellospring.qr.entity.QrCodeStatus;
import com.hellospring.qr.mapper.QrCodeMapper;
import com.hellospring.qr.repository.QrCodeRepository;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.util.UriComponentsBuilder;

@Service
@RequiredArgsConstructor
@Validated
public class QrCodeService {

    private static final String PRODUCT_SKU_URL = "https://hello-spring.local/product/sku";
    private static final String VARIANT_NOT_FOUND_MESSAGE = "Product variant not found";
    private static final String ACTIVE_QR_NOT_FOUND_MESSAGE = "Active QR code not found for product variant";
    private static final int QR_IMAGE_SIZE = 300;

    private final QrCodeRepository qrCodeRepository;
    private final ProductVariantRepository productVariantRepository;
    private final QrCodeMapper qrCodeMapper;

    @Transactional
    public QrCodeResponse generateQrCode(UUID variantId) {
        ProductVariant variant = productVariantRepository.findById(variantId)
                .orElseThrow(() -> new ResourceNotFoundException(VARIANT_NOT_FOUND_MESSAGE));

        return qrCodeRepository.findByVariantIdAndStatus(variantId, QrCodeStatus.ACTIVE)
                .map(qrCodeMapper::toResponse)
                .orElseGet(() -> createQrCode(variant));
    }

    @Transactional(readOnly = true)
    public byte[] downloadQrCode(UUID variantId) {
        QrCode qrCode = findActiveQrCode(variantId);
        return generateQrPng(qrCode.getQrContent());
    }

    @Transactional(readOnly = true)
    public QrCodeResponse getQrCodeByVariantId(UUID variantId) {
        return qrCodeMapper.toResponse(findActiveQrCode(variantId));
    }

    @Transactional
    public QrCodeResponse deactivateQrCode(UUID variantId) {
        QrCode qrCode = findActiveQrCode(variantId);
        qrCode.setStatus(QrCodeStatus.DEACTIVATED);
        return qrCodeMapper.toResponse(qrCodeRepository.saveAndFlush(qrCode));
    }

    private QrCodeResponse createQrCode(ProductVariant variant) {
        String publicToken = generatePublicToken();
        QrCode qrCode = QrCode.builder()
                .variant(variant)
                .publicToken(publicToken)
                .qrContent(buildQrContent(variant, publicToken))
                .status(QrCodeStatus.ACTIVE)
                .generatedBy(getCurrentUserIdOrNull())
                .build();

        return qrCodeMapper.toResponse(qrCodeRepository.saveAndFlush(qrCode));
    }

    private QrCode findActiveQrCode(UUID variantId) {
        return qrCodeRepository.findByVariantIdAndStatus(variantId, QrCodeStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException(ACTIVE_QR_NOT_FOUND_MESSAGE));
    }

    private String generatePublicToken() {
        String publicToken;
        do {
            publicToken = UUID.randomUUID().toString().replace("-", "");
        } while (qrCodeRepository.existsByPublicToken(publicToken));
        return publicToken;
    }

    private String buildQrContent(ProductVariant variant, String publicToken) {
        return UriComponentsBuilder.fromUriString(PRODUCT_SKU_URL)
                .pathSegment(variant.getSku())
                .queryParam("qr", publicToken)
                .build()
                .encode()
                .toUriString();
    }

    private byte[] generateQrPng(String qrContent) {
        Map<EncodeHintType, Object> hints = Map.of(
                EncodeHintType.CHARACTER_SET, StandardCharsets.UTF_8.name(),
                EncodeHintType.MARGIN, 1);

        try (ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
            BitMatrix bitMatrix = new QRCodeWriter()
                    .encode(qrContent, BarcodeFormat.QR_CODE, QR_IMAGE_SIZE, QR_IMAGE_SIZE, hints);
            MatrixToImageWriter.writeToStream(bitMatrix, "PNG", outputStream);
            return outputStream.toByteArray();
        } catch (WriterException | IOException exception) {
            throw new IllegalStateException("Failed to generate QR code image", exception);
        }
    }

    private UUID getCurrentUserIdOrNull() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof CustomUserDetails userDetails) {
            return userDetails.getUserId();
        }
        return null;
    }
}
