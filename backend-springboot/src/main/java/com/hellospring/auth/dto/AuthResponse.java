package com.hellospring.auth.dto;

import com.hellospring.user.entity.Role;
import java.util.UUID;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        String tokenType,
        long expiresIn,
        UUID userId,
        String fullName,
        String email,
        Role role
) {
}
