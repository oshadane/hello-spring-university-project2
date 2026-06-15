package com.hellospring.qr.controller;

import com.hellospring.common.response.ApiResponse;
import com.hellospring.qr.dto.QrCodeResponse;
import com.hellospring.qr.service.QrCodeService;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/qr")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('OWNER', 'STOCK_MANAGER')")
public class QrCodeController {

    private final QrCodeService qrCodeService;

    @PostMapping("/generate/{variantId}")
    public ResponseEntity<ApiResponse<QrCodeResponse>> generateQrCode(@PathVariable UUID variantId) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("QR code generated", qrCodeService.generateQrCode(variantId)));
    }

    @GetMapping("/{variantId}/download")
    public ResponseEntity<byte[]> downloadQrCode(@PathVariable UUID variantId) {
        QrCodeResponse qrCode = qrCodeService.getQrCodeByVariantId(variantId);
        ContentDisposition contentDisposition = ContentDisposition.attachment()
                .filename("qr-" + qrCode.sku() + ".png")
                .build();

        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .header(HttpHeaders.CONTENT_DISPOSITION, contentDisposition.toString())
                .body(qrCodeService.downloadQrCode(variantId));
    }

    @GetMapping("/variant/{variantId}")
    public ResponseEntity<ApiResponse<QrCodeResponse>> getQrCodeByVariantId(@PathVariable UUID variantId) {
        return ResponseEntity.ok(ApiResponse.success(
                "QR code retrieved successfully",
                qrCodeService.getQrCodeByVariantId(variantId)));
    }

    @PutMapping("/{variantId}/deactivate")
    public ResponseEntity<ApiResponse<QrCodeResponse>> deactivateQrCode(@PathVariable UUID variantId) {
        return ResponseEntity.ok(ApiResponse.success(
                "QR code deactivated successfully",
                qrCodeService.deactivateQrCode(variantId)));
    }
}
