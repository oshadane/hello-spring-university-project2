package com.hellospring.shop.service;

import com.hellospring.auth.security.CustomUserDetails;
import com.hellospring.common.exception.BadRequestException;
import com.hellospring.common.exception.UnauthorizedException;
import com.hellospring.shop.dto.ShopStatusResponse;
import com.hellospring.shop.dto.UpdateShopStatusRequest;
import com.hellospring.shop.entity.ShopSetting;
import com.hellospring.shop.entity.ShopSettingKey;
import com.hellospring.shop.mapper.ShopSettingsMapper;
import com.hellospring.shop.repository.ShopSettingsRepository;
import com.hellospring.user.entity.Role;
import com.hellospring.user.entity.User;
import com.hellospring.user.repository.UserRepository;
import jakarta.validation.Valid;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

@Service
@RequiredArgsConstructor
@Validated
public class ShopSettingsService {

    private static final String AUTHENTICATED_USER_NOT_FOUND_MESSAGE = "Authenticated user not found";
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");
    private static final Set<ShopSettingKey> ALL_SETTING_KEYS = EnumSet.allOf(ShopSettingKey.class);

    private final ShopSettingsRepository shopSettingsRepository;
    private final ShopSettingsMapper shopSettingsMapper;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public ShopStatusResponse getShopStatus() {
        return shopSettingsMapper.toResponse(shopSettingsRepository.findBySettingKeyIn(ALL_SETTING_KEYS));
    }

    @Transactional
    public ShopStatusResponse updateShopStatus(@Valid UpdateShopStatusRequest request) {
        User owner = getCurrentOwner();
        List<ShopSetting> existingSettings = shopSettingsRepository.findBySettingKeyIn(ALL_SETTING_KEYS);
        Map<ShopSettingKey, ShopSetting> settingsByKey = new EnumMap<>(ShopSettingKey.class);
        existingSettings.forEach(setting -> settingsByKey.put(setting.getSettingKey(), setting));

        LocalDateTime updatedAt = LocalDateTime.now();
        List<ShopSetting> updatedSettings = new ArrayList<>();

        if (request.open() != null) {
            updateSetting(
                    settingsByKey,
                    updatedSettings,
                    ShopSettingKey.SHOP_OPEN_STATUS,
                    request.open() ? "OPEN" : "CLOSED",
                    owner,
                    updatedAt);
        }
        if (request.message() != null) {
            updateSetting(
                    settingsByKey,
                    updatedSettings,
                    ShopSettingKey.SHOP_STATUS_MESSAGE,
                    request.message().strip(),
                    owner,
                    updatedAt);
        }
        if (request.openTime() != null) {
            updateSetting(
                    settingsByKey,
                    updatedSettings,
                    ShopSettingKey.SHOP_OPEN_TIME,
                    normalizeTime(request.openTime(), "openTime"),
                    owner,
                    updatedAt);
        }
        if (request.closeTime() != null) {
            updateSetting(
                    settingsByKey,
                    updatedSettings,
                    ShopSettingKey.SHOP_CLOSE_TIME,
                    normalizeTime(request.closeTime(), "closeTime"),
                    owner,
                    updatedAt);
        }
        if (request.timezone() != null) {
            updateSetting(
                    settingsByKey,
                    updatedSettings,
                    ShopSettingKey.SHOP_TIMEZONE,
                    normalizeNonBlank(request.timezone(), "timezone"),
                    owner,
                    updatedAt);
        }
        if (request.contactNumber() != null) {
            updateSetting(
                    settingsByKey,
                    updatedSettings,
                    ShopSettingKey.SHOP_CONTACT_NUMBER,
                    normalizeNonBlank(request.contactNumber(), "contactNumber"),
                    owner,
                    updatedAt);
        }
        if (request.address() != null) {
            updateSetting(
                    settingsByKey,
                    updatedSettings,
                    ShopSettingKey.SHOP_ADDRESS,
                    normalizeNonBlank(request.address(), "address"),
                    owner,
                    updatedAt);
        }
        if (request.appointmentSlotDurationMinutes() != null) {
            if (request.appointmentSlotDurationMinutes() <= 0) {
                throw new BadRequestException("appointmentSlotDurationMinutes must be positive");
            }
            updateSetting(
                    settingsByKey,
                    updatedSettings,
                    ShopSettingKey.APPOINTMENT_SLOT_DURATION_MINUTES,
                    request.appointmentSlotDurationMinutes().toString(),
                    owner,
                    updatedAt);
        }

        if (!updatedSettings.isEmpty()) {
            shopSettingsRepository.saveAll(updatedSettings);
        }
        return shopSettingsMapper.toResponse(shopSettingsRepository.findBySettingKeyIn(ALL_SETTING_KEYS));
    }

    private void updateSetting(
            Map<ShopSettingKey, ShopSetting> settingsByKey,
            List<ShopSetting> updatedSettings,
            ShopSettingKey key,
            String value,
            User owner,
            LocalDateTime updatedAt) {
        ShopSetting setting = settingsByKey.computeIfAbsent(
                key,
                missingKey -> ShopSetting.builder().settingKey(missingKey).build());
        setting.setSettingValue(value);
        setting.setUpdatedBy(owner);
        setting.setUpdatedAt(updatedAt);
        updatedSettings.add(setting);
    }

    private String normalizeTime(String value, String fieldName) {
        try {
            return LocalTime.parse(value, TIME_FORMATTER).format(TIME_FORMATTER);
        } catch (DateTimeParseException exception) {
            throw new BadRequestException(fieldName + " must use HH:mm format");
        }
    }

    private String normalizeNonBlank(String value, String fieldName) {
        String normalizedValue = value.strip();
        if (normalizedValue.isEmpty()) {
            throw new BadRequestException(fieldName + " must not be blank");
        }
        return normalizedValue;
    }

    private User getCurrentOwner() {
        User user = getCurrentUser();
        if (user.getRole() != Role.OWNER) {
            throw new AccessDeniedException("Access denied");
        }
        return user;
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new UnauthorizedException("Authentication required");
        }

        if (authentication.getPrincipal() instanceof CustomUserDetails userDetails) {
            return userRepository.findByIdAndIsActiveTrue(userDetails.getUserId())
                    .orElseThrow(() -> new UnauthorizedException(AUTHENTICATED_USER_NOT_FOUND_MESSAGE));
        }

        String email = authentication.getName();
        if (email == null || email.isBlank()) {
            throw new UnauthorizedException(AUTHENTICATED_USER_NOT_FOUND_MESSAGE);
        }
        return userRepository.findByEmailAndIsActiveTrue(email.trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new UnauthorizedException(AUTHENTICATED_USER_NOT_FOUND_MESSAGE));
    }
}
