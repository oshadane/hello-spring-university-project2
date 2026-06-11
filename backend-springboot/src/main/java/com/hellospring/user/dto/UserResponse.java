package com.hellospring.user.dto;

import com.hellospring.user.entity.Role;
import java.time.LocalDateTime;
import java.util.UUID;

public record UserResponse(
        UUID id,
        String fullName,
        String email,
        String phone,
        Role role,
        LocalDateTime emailVerifiedAt,
        LocalDateTime lastLoginAt,
        Boolean isActive,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
