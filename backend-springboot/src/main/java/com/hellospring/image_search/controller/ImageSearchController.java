package com.hellospring.image_search.controller;

import com.hellospring.common.response.ApiResponse;
import com.hellospring.image_search.dto.ImageSearchLogResponse;
import com.hellospring.image_search.dto.ImageSearchResponse;
import com.hellospring.image_search.service.ImageSearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/image-search")
@RequiredArgsConstructor
public class ImageSearchController {

    private final ImageSearchService imageSearchService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ImageSearchResponse>> searchByImage(
            @RequestParam(required = false) MultipartFile image,
            @RequestParam(required = false) String guestSessionId) {
        return ResponseEntity.ok(ApiResponse.success(
                "Image search completed successfully",
                imageSearchService.searchByImage(image, guestSessionId)));
    }

    @GetMapping("/my/logs")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<Page<ImageSearchLogResponse>>> getMyImageSearchLogs(Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(
                "Image search logs retrieved successfully",
                imageSearchService.getMyImageSearchLogs(pageable)));
    }
}
