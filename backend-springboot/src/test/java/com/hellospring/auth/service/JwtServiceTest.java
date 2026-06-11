package com.hellospring.auth.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.hellospring.auth.security.CustomUserDetails;
import com.hellospring.user.entity.Role;
import com.hellospring.user.entity.User;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class JwtServiceTest {

    private static final String TEST_SECRET = "test-secret-that-is-at-least-thirty-two-characters-long";

    private final JwtService jwtService = new JwtService(TEST_SECRET, 900_000);

    @Test
    void generatesValidAccessTokenWithExpectedSubject() {
        User user = User.builder()
                .id(UUID.randomUUID())
                .email("customer@example.com")
                .passwordHash("hash")
                .role(Role.CUSTOMER)
                .isActive(Boolean.TRUE)
                .build();

        String token = jwtService.generateAccessToken(user);

        assertThat(jwtService.extractEmail(token)).isEqualTo(user.getEmail());
        assertThat(jwtService.isTokenValid(token, new CustomUserDetails(user))).isTrue();
        assertThat(jwtService.extractExpiration(token)).isAfter(new java.util.Date());
    }
}
