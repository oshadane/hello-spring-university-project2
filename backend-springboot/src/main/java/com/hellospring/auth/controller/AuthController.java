package com.hellospring.auth.controller;

import com.hellospring.auth.dto.AuthResponse;
import com.hellospring.auth.dto.CurrentUserResponse;
import com.hellospring.auth.dto.LoginRequest;
import com.hellospring.auth.dto.RefreshTokenRequest;
import com.hellospring.auth.dto.RegisterRequest;
import com.hellospring.auth.dto.UpdateCurrentUserRequest;
import com.hellospring.auth.service.AuthService;
import com.hellospring.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/auth/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Registration successful", authService.register(request)));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Login successful", authService.login(request)));
    }

    @PostMapping("/auth/refresh-token")
    public ResponseEntity<ApiResponse<AuthResponse>> refreshToken(@Valid @RequestBody RefreshTokenRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Token refreshed successfully", authService.refreshToken(request)));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<CurrentUserResponse>> getCurrentUser() {
        return ResponseEntity.ok(ApiResponse.success("Current user retrieved successfully", authService.getCurrentUser()));
    }

    @PatchMapping("/me")
    public ResponseEntity<ApiResponse<CurrentUserResponse>> updateCurrentUser(
            @Valid @RequestBody UpdateCurrentUserRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Account details updated successfully", authService.updateCurrentUser(request)));
    }
}
