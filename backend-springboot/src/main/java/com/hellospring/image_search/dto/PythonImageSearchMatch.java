package com.hellospring.image_search.dto;

import java.math.BigDecimal;

public record PythonImageSearchMatch(
        String label,
        BigDecimal confidence
) {
}
