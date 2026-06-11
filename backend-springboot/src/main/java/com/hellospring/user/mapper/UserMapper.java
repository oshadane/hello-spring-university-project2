package com.hellospring.user.mapper;

import com.hellospring.user.dto.CreateUserRequest;
import com.hellospring.user.dto.UserResponse;
import com.hellospring.user.entity.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public User toEntity(CreateUserRequest request) {
        return User.builder()
                .fullName(request.fullName())
                .email(request.email())
                .passwordHash(request.passwordHash())
                .phone(request.phone())
                .role(request.role())
                .isActive(request.isActive() != null ? request.isActive() : Boolean.TRUE)
                .build();
    }

    public UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getEmailVerifiedAt(),
                user.getLastLoginAt(),
                user.getIsActive(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
