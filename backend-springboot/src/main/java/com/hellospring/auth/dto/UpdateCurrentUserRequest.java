package com.hellospring.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateCurrentUserRequest(
        @NotBlank
        @Size(max = 150)
        String fullName,

        @Size(max = 30)
        String phone
) {
}
