package com.hellospring.common.response;

import java.util.List;

public record ErrorResponse(
        boolean success,
        String message,
        List<FieldError> errors
) {

    public static ErrorResponse of(String message) {
        return new ErrorResponse(false, message, List.of());
    }

    public static ErrorResponse of(String message, List<FieldError> errors) {
        return new ErrorResponse(false, message, errors);
    }

    public record FieldError(
            String field,
            String message
    ) {
    }
}
