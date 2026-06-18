package com.hellospring.image_search.controller;

import com.hellospring.common.response.ApiResponse;
import com.hellospring.image_search.dto.ImageSearchLogResponse;
import com.hellospring.image_search.entity.ImageSearchStatus;
import com.hellospring.image_search.service.ImageSearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/image-search")
@RequiredArgsConstructor
@PreAuthorize("hasRole('OWNER')")
public class AdminImageSearchController {

    private final ImageSearchService imageSearchService;

    @GetMapping("/logs")
    public ResponseEntity<ApiResponse<Page<ImageSearchLogResponse>>> getImageSearchLogs(
            @RequestParam(required = false) ImageSearchStatus status,
            Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(
                "Image search logs retrieved successfully",
                imageSearchService.getAdminImageSearchLogs(status, pageable)));
    }
}
