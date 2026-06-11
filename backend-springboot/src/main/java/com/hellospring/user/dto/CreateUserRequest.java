package com.hellospring.user.dto;

import com.hellospring.user.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateUserRequest(
        @NotBlank
        @Size(max = 150)
        String fullName,

        @NotBlank
        @Email
        @Size(max = 150)
        String email,

        @NotBlank
        @Size(max = 255)
        String passwordHash,

        @Size(max = 30)
        String phone,

        @NotNull
        Role role,

        Boolean isActive
) {
}
