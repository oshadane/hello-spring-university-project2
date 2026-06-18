package com.hellospring.image_search.dto;

import java.math.BigDecimal;
import java.util.List;

public record PythonImageSearchResponse(
        String predictedLabel,
        BigDecimal confidence,
        List<PythonImageSearchMatch> matches
) {
}
