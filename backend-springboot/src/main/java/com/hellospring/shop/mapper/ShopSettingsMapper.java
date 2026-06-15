package com.hellospring.shop.mapper;

import com.hellospring.shop.dto.ShopStatusResponse;
import com.hellospring.shop.entity.ShopSetting;
import com.hellospring.shop.entity.ShopSettingKey;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.EnumMap;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class ShopSettingsMapper {

    private static final String DEFAULT_STATUS_MESSAGE = "Shop status is not available";
    private static final String DEFAULT_OPEN_TIME = "09:00";
    private static final String DEFAULT_CLOSE_TIME = "18:00";
    private static final String DEFAULT_TIMEZONE = "Asia/Colombo";
    private static final int DEFAULT_SLOT_DURATION_MINUTES = 30;

    public ShopStatusResponse toResponse(Collection<ShopSetting> settings) {
        Map<ShopSettingKey, String> values = new EnumMap<>(ShopSettingKey.class);
        LocalDateTime latestUpdatedAt = null;

        if (settings != null) {
            for (ShopSetting setting : settings) {
                if (setting == null || setting.getSettingKey() == null) {
                    continue;
                }
                if (setting.getSettingValue() != null) {
                    values.put(setting.getSettingKey(), setting.getSettingValue());
                }
                if (setting.getUpdatedAt() != null
                        && (latestUpdatedAt == null || setting.getUpdatedAt().isAfter(latestUpdatedAt))) {
                    latestUpdatedAt = setting.getUpdatedAt();
                }
            }
        }

        return new ShopStatusResponse(
                "OPEN".equalsIgnoreCase(valueOrDefault(values, ShopSettingKey.SHOP_OPEN_STATUS, "CLOSED")),
                valueOrDefault(values, ShopSettingKey.SHOP_STATUS_MESSAGE, DEFAULT_STATUS_MESSAGE),
                valueOrDefault(values, ShopSettingKey.SHOP_OPEN_TIME, DEFAULT_OPEN_TIME),
                valueOrDefault(values, ShopSettingKey.SHOP_CLOSE_TIME, DEFAULT_CLOSE_TIME),
                valueOrDefault(values, ShopSettingKey.SHOP_TIMEZONE, DEFAULT_TIMEZONE),
                valueOrDefault(values, ShopSettingKey.SHOP_CONTACT_NUMBER, ""),
                valueOrDefault(values, ShopSettingKey.SHOP_ADDRESS, ""),
                positiveIntegerOrDefault(
                        values.get(ShopSettingKey.APPOINTMENT_SLOT_DURATION_MINUTES),
                        DEFAULT_SLOT_DURATION_MINUTES),
                latestUpdatedAt);
    }

    private String valueOrDefault(Map<ShopSettingKey, String> values, ShopSettingKey key, String defaultValue) {
        String value = values.get(key);
        return value == null ? defaultValue : value;
    }

    private int positiveIntegerOrDefault(String value, int defaultValue) {
        try {
            int parsedValue = Integer.parseInt(value);
            return parsedValue > 0 ? parsedValue : defaultValue;
        } catch (NumberFormatException exception) {
            return defaultValue;
        }
    }
}
