package com.hellospring.image_search.service;

import com.hellospring.auth.security.CustomUserDetails;
import com.hellospring.common.exception.BadRequestException;
import com.hellospring.common.exception.UnauthorizedException;
import com.hellospring.image_search.dto.ImageSearchLogResponse;
import com.hellospring.image_search.dto.ImageSearchProductResult;
import com.hellospring.image_search.dto.ImageSearchResponse;
import com.hellospring.image_search.dto.PythonImageSearchResponse;
import com.hellospring.image_search.entity.ImageSearchLog;
import com.hellospring.image_search.entity.ImageSearchStatus;
import com.hellospring.image_search.exception.ImageSearchUnavailableException;
import com.hellospring.image_search.mapper.ImageSearchMapper;
import com.hellospring.image_search.repository.ImageSearchLogRepository;
import com.hellospring.user.entity.Role;
import com.hellospring.user.entity.User;
import com.hellospring.user.repository.UserRepository;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
@Validated
public class ImageSearchService {

    private static final Set<String> ALLOWED_CONTENT_TYPES =
            Set.of("image/jpeg", "image/png", "image/webp");
    private static final String AUTHENTICATED_USER_NOT_FOUND_MESSAGE = "Authenticated user not found";
    private static final String GENERIC_FAILURE_MESSAGE = "Image search could not be completed";

    private final ImageSearchLogRepository imageSearchLogRepository;
    private final ImageSearchMapper imageSearchMapper;
    private final PythonImageSearchClient pythonImageSearchClient;
    private final ImageSearchProductMatcher imageSearchProductMatcher;
    private final UserRepository userRepository;

    @Value("${app.image-search.max-file-size-mb:5}")
    private long maxFileSizeMb;

    @Transactional(noRollbackFor = {BadRequestException.class, ImageSearchUnavailableException.class})
    public ImageSearchResponse searchByImage(MultipartFile image, String guestSessionId) {
        ImageSearchLog log = createLog(image, normalizeGuestSessionId(guestSessionId));
        try {
            validateImage(image);
            PythonImageSearchResponse aiResponse = pythonImageSearchClient.searchSimilarProducts(image);
            log.setPredictedLabel(limit(aiResponse.predictedLabel(), 150));
            log.setConfidence(aiResponse.confidence());

            List<ImageSearchProductResult> results = imageSearchProductMatcher.findMatchingProducts(aiResponse);
            log.setStatus(ImageSearchStatus.SUCCESS);
            log.setErrorMessage(null);
            ImageSearchLog savedLog = imageSearchLogRepository.saveAndFlush(log);
            return new ImageSearchResponse(
                    savedLog.getId(),
                    savedLog.getPredictedLabel(),
                    savedLog.getConfidence(),
                    results,
                    savedLog.getCreatedAt());
        } catch (BadRequestException | ImageSearchUnavailableException exception) {
            saveFailedLog(log, exception.getMessage());
            throw exception;
        } catch (Exception exception) {
            saveFailedLog(log, GENERIC_FAILURE_MESSAGE);
            throw new ImageSearchUnavailableException(GENERIC_FAILURE_MESSAGE, exception);
        }
    }

    @Transactional(readOnly = true)
    public Page<ImageSearchLogResponse> getMyImageSearchLogs(Pageable pageable) {
        User customer = getCurrentCustomer();
        return imageSearchLogRepository.findByCustomerId(customer.getId(), pageable)
                .map(imageSearchMapper::toLogResponse);
    }

    @Transactional(readOnly = true)
    public Page<ImageSearchLogResponse> getAdminImageSearchLogs(ImageSearchStatus status, Pageable pageable) {
        Page<ImageSearchLog> logs = status == null
                ? imageSearchLogRepository.findAll(pageable)
                : imageSearchLogRepository.findByStatus(status, pageable);
        return logs.map(imageSearchMapper::toLogResponse);
    }

    void validateImage(MultipartFile image) {
        if (image == null || image.isEmpty()) {
            throw new BadRequestException("Image file is required and must not be empty");
        }
        String contentType = image.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase(Locale.ROOT))) {
            throw new BadRequestException("Unsupported image content type");
        }
        long maxFileSizeBytes = Math.max(maxFileSizeMb, 1) * 1024L * 1024L;
        if (image.getSize() > maxFileSizeBytes) {
            throw new BadRequestException("Image file exceeds the maximum allowed size");
        }
    }

    private ImageSearchLog createLog(MultipartFile image, String guestSessionId) {
        return ImageSearchLog.builder()
                .customer(getAuthenticatedUser()
                        .filter(user -> user.getRole() == Role.CUSTOMER)
                        .orElse(null))
                .guestSessionId(guestSessionId)
                .originalFilename(image == null ? null : limit(image.getOriginalFilename(), 255))
                .contentType(image == null ? null : limit(image.getContentType(), 100))
                .fileSizeBytes(image == null ? null : image.getSize())
                .build();
    }

    private void saveFailedLog(ImageSearchLog log, String errorMessage) {
        log.setStatus(ImageSearchStatus.FAILED);
        log.setErrorMessage(errorMessage == null || errorMessage.isBlank() ? GENERIC_FAILURE_MESSAGE : errorMessage);
        imageSearchLogRepository.saveAndFlush(log);
    }

    private User getCurrentCustomer() {
        User user = getAuthenticatedUser()
                .orElseThrow(() -> new UnauthorizedException("Authentication required"));
        if (user.getRole() != Role.CUSTOMER) {
            throw new AccessDeniedException("Access denied");
        }
        return user;
    }

    private Optional<User> getAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            return Optional.empty();
        }

        User user;
        if (authentication.getPrincipal() instanceof CustomUserDetails userDetails) {
            user = userRepository.findByIdAndIsActiveTrue(userDetails.getUserId())
                    .orElseThrow(() -> new UnauthorizedException(AUTHENTICATED_USER_NOT_FOUND_MESSAGE));
        } else {
            String email = authentication.getName();
            if (email == null || email.isBlank()) {
                throw new UnauthorizedException(AUTHENTICATED_USER_NOT_FOUND_MESSAGE);
            }
            user = userRepository.findByEmailAndIsActiveTrue(email.strip().toLowerCase(Locale.ROOT))
                    .orElseThrow(() -> new UnauthorizedException(AUTHENTICATED_USER_NOT_FOUND_MESSAGE));
        }
        return Optional.of(user);
    }

    private String normalizeGuestSessionId(String guestSessionId) {
        if (guestSessionId == null || guestSessionId.isBlank()) {
            return null;
        }
        String normalized = guestSessionId.strip();
        if (normalized.length() > 100) {
            throw new BadRequestException("guestSessionId must not exceed 100 characters");
        }
        return normalized;
    }

    private String limit(String value, int maxLength) {
        if (value == null || value.length() <= maxLength) {
            return value;
        }
        return value.substring(0, maxLength);
    }
}
