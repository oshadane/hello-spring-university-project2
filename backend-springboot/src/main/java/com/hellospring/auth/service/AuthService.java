package com.hellospring.auth.service;

import com.hellospring.auth.dto.AuthResponse;
import com.hellospring.auth.dto.CurrentUserResponse;
import com.hellospring.auth.dto.LoginRequest;
import com.hellospring.auth.dto.RefreshTokenRequest;
import com.hellospring.auth.dto.RegisterRequest;
import com.hellospring.auth.dto.UpdateCurrentUserRequest;
import com.hellospring.auth.entity.RefreshToken;
import com.hellospring.auth.repository.RefreshTokenRepository;
import com.hellospring.common.exception.ConflictException;
import com.hellospring.common.exception.UnauthorizedException;
import com.hellospring.user.entity.Role;
import com.hellospring.user.entity.User;
import com.hellospring.user.repository.UserRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final String INVALID_CREDENTIALS_MESSAGE = "Invalid email or password";
    private static final String INVALID_REFRESH_TOKEN_MESSAGE = "Invalid or expired refresh token";
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final AuthenticationManager authenticationManager;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Value("${app.jwt.refresh-token-expiration-ms}")
    private long refreshTokenExpirationMs;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = normalizeEmail(request.email());
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException("Email already exists");
        }

        User user = User.builder()
                .fullName(request.fullName().trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.password()))
                .phone(request.phone())
                .role(Role.CUSTOMER)
                .isActive(Boolean.TRUE)
                .build();

        User savedUser = userRepository.save(user);
        return issueTokens(savedUser);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = normalizeEmail(request.email());
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(normalizedEmail, request.password()));
        } catch (BadCredentialsException exception) {
            throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
        }

        User user = userRepository.findByEmailAndIsActiveTrue(normalizedEmail)
                .orElseThrow(() -> new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE));
        user.setLastLoginAt(LocalDateTime.now());

        return issueTokens(user);
    }

    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        RefreshToken storedToken = refreshTokenRepository
                .findByTokenHashAndRevokedAtIsNull(hashRefreshToken(request.refreshToken()))
                .orElseThrow(() -> new UnauthorizedException(INVALID_REFRESH_TOKEN_MESSAGE));

        User user = storedToken.getUser();
        if (storedToken.getExpiresAt().isBefore(LocalDateTime.now()) || !Boolean.TRUE.equals(user.getIsActive())) {
            throw new UnauthorizedException(INVALID_REFRESH_TOKEN_MESSAGE);
        }

        storedToken.setRevokedAt(LocalDateTime.now());
        return issueTokens(user);
    }

    @Transactional(readOnly = true)
    public CurrentUserResponse getCurrentUser() {
        return toCurrentUserResponse(getAuthenticatedActiveUser());
    }

    @Transactional
    public CurrentUserResponse updateCurrentUser(UpdateCurrentUserRequest request) {
        User user = getAuthenticatedActiveUser();
        user.setFullName(request.fullName().trim());
        user.setPhone(normalizeOptionalText(request.phone()));
        user.setUpdatedAt(LocalDateTime.now());

        return toCurrentUserResponse(user);
    }

    private AuthResponse issueTokens(User user) {
        String accessToken = jwtService.generateAccessToken(user);
        String rawRefreshToken = generateRawRefreshToken();

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .tokenHash(hashRefreshToken(rawRefreshToken))
                .expiresAt(LocalDateTime.now().plusNanos(refreshTokenExpirationMs * 1_000_000))
                .build();
        refreshTokenRepository.save(refreshToken);

        return buildAuthResponse(user, accessToken, rawRefreshToken);
    }

    private AuthResponse buildAuthResponse(User user, String accessToken, String refreshToken) {
        return new AuthResponse(
                accessToken,
                refreshToken,
                "Bearer",
                jwtService.getAccessTokenExpirationMs(),
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole());
    }

    private String generateRawRefreshToken() {
        byte[] tokenBytes = new byte[32];
        SECURE_RANDOM.nextBytes(tokenBytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(tokenBytes);
    }

    private String hashRefreshToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(rawToken.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is not available", exception);
        }
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private User getAuthenticatedActiveUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserDetails userDetails)) {
            throw new UnauthorizedException("Authentication required");
        }

        return userRepository.findByEmailAndIsActiveTrue(normalizeEmail(userDetails.getUsername()))
                .orElseThrow(() -> new UnauthorizedException("Authenticated user is no longer active"));
    }

    private CurrentUserResponse toCurrentUserResponse(User user) {
        return new CurrentUserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getIsActive(),
                user.getEmailVerifiedAt(),
                user.getLastLoginAt(),
                user.getCreatedAt(),
                user.getUpdatedAt());
    }

    private String normalizeOptionalText(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }
}
