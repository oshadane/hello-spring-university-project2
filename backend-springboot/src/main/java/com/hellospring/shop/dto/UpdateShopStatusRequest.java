package com.hellospring.shop.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record UpdateShopStatusRequest(
        Boolean open,

        @Size(max = 500)
        String message,

        @Pattern(regexp = "(?:[01]\\d|2[0-3]):[0-5]\\d", message = "must use HH:mm format")
        String openTime,

        @Pattern(regexp = "(?:[01]\\d|2[0-3]):[0-5]\\d", message = "must use HH:mm format")
        String closeTime,

        @Pattern(regexp = "(?s).*\\S.*", message = "must not be blank")
        String timezone,

        @Pattern(regexp = "(?s).*\\S.*", message = "must not be blank")
        String contactNumber,

        @Pattern(regexp = "(?s).*\\S.*", message = "must not be blank")
        String address,

        @Positive
        Integer appointmentSlotDurationMinutes
) {
}
