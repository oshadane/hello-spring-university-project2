package com.hellospring.image_search.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hellospring.auth.security.CustomUserDetails;
import com.hellospring.common.exception.BadRequestException;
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
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class ImageSearchServiceTest {

    @Mock
    private ImageSearchLogRepository imageSearchLogRepository;

    @Mock
    private PythonImageSearchClient pythonImageSearchClient;

    @Mock
    private ImageSearchProductMatcher imageSearchProductMatcher;

    @Mock
    private UserRepository userRepository;

    private ImageSearchService imageSearchService;

    @BeforeEach
    void setUp() {
        imageSearchService = new ImageSearchService(
                imageSearchLogRepository,
                new ImageSearchMapper(),
                pythonImageSearchClient,
                imageSearchProductMatcher,
                userRepository);
        ReflectionTestUtils.setField(imageSearchService, "maxFileSizeMb", 5L);
        lenient().when(imageSearchLogRepository.saveAndFlush(any(ImageSearchLog.class)))
                .thenAnswer(invocation -> savedLog(invocation.getArgument(0)));
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void guestSearchSavesSuccessfulLogAndReturnsMatchedProducts() {
        MockMultipartFile image = image("dress.png", "image/png", new byte[] {1, 2, 3});
        PythonImageSearchResponse aiResponse =
                new PythonImageSearchResponse("dress", new BigDecimal("0.8700"), List.of());
        ImageSearchProductResult productResult = productResult();
        when(pythonImageSearchClient.searchSimilarProducts(image)).thenReturn(aiResponse);
        when(imageSearchProductMatcher.findMatchingProducts(aiResponse)).thenReturn(List.of(productResult));

        ImageSearchResponse response = imageSearchService.searchByImage(image, " guest-001 ");

        assertThat(response.predictedLabel()).isEqualTo("dress");
        assertThat(response.results()).containsExactly(productResult);
        ArgumentCaptor<ImageSearchLog> logCaptor = ArgumentCaptor.forClass(ImageSearchLog.class);
        verify(imageSearchLogRepository).saveAndFlush(logCaptor.capture());
        assertThat(logCaptor.getValue().getStatus()).isEqualTo(ImageSearchStatus.SUCCESS);
        assertThat(logCaptor.getValue().getGuestSessionId()).isEqualTo("guest-001");
        assertThat(logCaptor.getValue().getCustomer()).isNull();
    }

    @Test
    void customerSearchLinksLogToAuthenticatedCustomer() {
        User customer = authenticateCustomer();
        MockMultipartFile image = image("dress.jpg", "image/jpeg", new byte[] {1});
        PythonImageSearchResponse aiResponse =
                new PythonImageSearchResponse("dress", new BigDecimal("0.9000"), List.of());
        when(pythonImageSearchClient.searchSimilarProducts(image)).thenReturn(aiResponse);
        when(imageSearchProductMatcher.findMatchingProducts(aiResponse)).thenReturn(List.of());

        imageSearchService.searchByImage(image, null);

        ArgumentCaptor<ImageSearchLog> logCaptor = ArgumentCaptor.forClass(ImageSearchLog.class);
        verify(imageSearchLogRepository).saveAndFlush(logCaptor.capture());
        assertThat(logCaptor.getValue().getCustomer()).isSameAs(customer);
        assertThat(logCaptor.getValue().getGuestSessionId()).isNull();
    }

    @Test
    void missingImageIsRejectedAndLoggedAsFailed() {
        assertThatThrownBy(() -> imageSearchService.searchByImage(null, "guest-001"))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Image file is required and must not be empty");

        assertFailedLog("Image file is required and must not be empty");
    }

    @Test
    void unsupportedContentTypeIsRejectedAndLoggedAsFailed() {
        MockMultipartFile image = image("notes.txt", "text/plain", new byte[] {1});

        assertThatThrownBy(() -> imageSearchService.searchByImage(image, null))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Unsupported image content type");

        assertFailedLog("Unsupported image content type");
    }

    @Test
    void oversizedImageIsRejectedAndLoggedAsFailed() {
        ReflectionTestUtils.setField(imageSearchService, "maxFileSizeMb", 1L);
        MockMultipartFile image = image("large.webp", "image/webp", new byte[1024 * 1024 + 1]);

        assertThatThrownBy(() -> imageSearchService.searchByImage(image, null))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Image file exceeds the maximum allowed size");

        assertFailedLog("Image file exceeds the maximum allowed size");
    }

    @Test
    void pythonServiceFailureIsLoggedAndRethrownAsControlledException() {
        MockMultipartFile image = image("dress.png", "image/png", new byte[] {1});
        when(pythonImageSearchClient.searchSimilarProducts(image))
                .thenThrow(new ImageSearchUnavailableException("Image search service is unavailable"));

        assertThatThrownBy(() -> imageSearchService.searchByImage(image, null))
                .isInstanceOf(ImageSearchUnavailableException.class)
                .hasMessage("Image search service is unavailable");

        assertFailedLog("Image search service is unavailable");
    }

    @Test
    void customerLogHistoryUsesOnlyCurrentCustomerId() {
        User customer = authenticateCustomer();
        PageRequest pageable = PageRequest.of(0, 10);
        ImageSearchLog log = savedLog(ImageSearchLog.builder()
                .customer(customer)
                .status(ImageSearchStatus.SUCCESS)
                .build());
        when(imageSearchLogRepository.findByCustomerId(customer.getId(), pageable))
                .thenReturn(new PageImpl<>(List.of(log), pageable, 1));

        ImageSearchLogResponse response = imageSearchService.getMyImageSearchLogs(pageable).getContent().get(0);

        assertThat(response.customerId()).isEqualTo(customer.getId());
        verify(imageSearchLogRepository).findByCustomerId(customer.getId(), pageable);
    }

    @Test
    void nonCustomerCannotReadCustomerLogHistory() {
        authenticate(Role.STOCK_MANAGER);

        assertThatThrownBy(() -> imageSearchService.getMyImageSearchLogs(PageRequest.of(0, 10)))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessage("Access denied");
    }

    @Test
    void adminLogHistoryFiltersByStatus() {
        PageRequest pageable = PageRequest.of(0, 10);
        ImageSearchLog log = savedLog(ImageSearchLog.builder()
                .status(ImageSearchStatus.FAILED)
                .errorMessage("Unavailable")
                .build());
        when(imageSearchLogRepository.findByStatus(ImageSearchStatus.FAILED, pageable))
                .thenReturn(new PageImpl<>(List.of(log), pageable, 1));

        ImageSearchLogResponse response =
                imageSearchService.getAdminImageSearchLogs(ImageSearchStatus.FAILED, pageable).getContent().get(0);

        assertThat(response.status()).isEqualTo(ImageSearchStatus.FAILED);
        verify(imageSearchLogRepository).findByStatus(ImageSearchStatus.FAILED, pageable);
    }

    private void assertFailedLog(String expectedMessage) {
        ArgumentCaptor<ImageSearchLog> logCaptor = ArgumentCaptor.forClass(ImageSearchLog.class);
        verify(imageSearchLogRepository).saveAndFlush(logCaptor.capture());
        assertThat(logCaptor.getValue().getStatus()).isEqualTo(ImageSearchStatus.FAILED);
        assertThat(logCaptor.getValue().getErrorMessage()).isEqualTo(expectedMessage);
    }

    private User authenticateCustomer() {
        return authenticate(Role.CUSTOMER);
    }

    private User authenticate(Role role) {
        User user = User.builder()
                .id(UUID.randomUUID())
                .email(role.name().toLowerCase() + "@example.com")
                .passwordHash("hash")
                .role(role)
                .isActive(true)
                .build();
        CustomUserDetails userDetails = new CustomUserDetails(user);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities()));
        when(userRepository.findByIdAndIsActiveTrue(user.getId())).thenReturn(Optional.of(user));
        return user;
    }

    private ImageSearchLog savedLog(ImageSearchLog log) {
        if (log.getId() == null) {
            log.setId(UUID.randomUUID());
        }
        if (log.getCreatedAt() == null) {
            log.setCreatedAt(LocalDateTime.now());
        }
        return log;
    }

    private MockMultipartFile image(String filename, String contentType, byte[] content) {
        return new MockMultipartFile("image", filename, contentType, content);
    }

    private ImageSearchProductResult productResult() {
        return new ImageSearchProductResult(
                UUID.randomUUID(),
                UUID.randomUUID(),
                "Spring Dress",
                "Dress",
                "HS-DRS-001",
                "M",
                "Blue",
                new BigDecimal("49.99"),
                "https://images.example/dress.jpg",
                5,
                "Matched predicted label: dress");
    }
}
