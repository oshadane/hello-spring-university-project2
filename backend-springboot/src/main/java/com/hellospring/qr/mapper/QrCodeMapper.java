package com.hellospring.qr.mapper;

import com.hellospring.qr.dto.QrCodeResponse;
import com.hellospring.qr.entity.QrCode;
import org.springframework.stereotype.Component;

@Component
public class QrCodeMapper {

    public QrCodeResponse toResponse(QrCode qrCode) {
        return new QrCodeResponse(
                qrCode.getId(),
                qrCode.getVariant().getId(),
                qrCode.getVariant().getSku(),
                qrCode.getPublicToken(),
                qrCode.getQrContent(),
                qrCode.getImageUrl(),
                qrCode.getStatus(),
                qrCode.getGeneratedBy(),
                qrCode.getPrintedAt(),
                qrCode.getCreatedAt());
    }
}
