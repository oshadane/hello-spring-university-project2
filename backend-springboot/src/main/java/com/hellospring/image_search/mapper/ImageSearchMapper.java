package com.hellospring.image_search.mapper;

import com.hellospring.image_search.dto.ImageSearchLogResponse;
import com.hellospring.image_search.entity.ImageSearchLog;
import org.springframework.stereotype.Component;

@Component
public class ImageSearchMapper {

    public ImageSearchLogResponse toLogResponse(ImageSearchLog log) {
        return new ImageSearchLogResponse(
                log.getId(),
                log.getCustomer() == null ? null : log.getCustomer().getId(),
                log.getGuestSessionId(),
                log.getOriginalFilename(),
                log.getContentType(),
                log.getFileSizeBytes(),
                log.getPredictedLabel(),
                log.getConfidence(),
                log.getStatus(),
                log.getErrorMessage(),
                log.getCreatedAt());
    }
}
