package com.hellospring.auth.dto;

import com.hellospring.user.entity.Role;
import java.time.LocalDateTime;
import java.util.UUID;

public record CurrentUserResponse(
        UUID id,
        String fullName,
        String email,
        String phone,
        Role role,
        Boolean isActive,
        LocalDateTime emailVerifiedAt,
        LocalDateTime lastLoginAt,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
