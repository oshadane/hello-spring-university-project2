package com.hellospring.image_search.service;

import com.hellospring.image_search.dto.PythonImageSearchResponse;
import com.hellospring.image_search.exception.ImageSearchUnavailableException;
import java.math.BigDecimal;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.multipart.MultipartFile;

@Service
public class PythonImageSearchClient {

    private static final String SERVICE_UNAVAILABLE_MESSAGE = "Image search service is unavailable";
    private static final String INVALID_RESPONSE_MESSAGE = "Image search service returned an invalid response";

    @Value("${app.image-search.python-service-url:http://localhost:8000}")
    private String pythonServiceUrl;

    @Value("${app.image-search.endpoint:/api/image-search}")
    private String endpoint;

    @Value("${app.image-search.timeout-seconds:15}")
    private long timeoutSeconds;

    public PythonImageSearchResponse searchSimilarProducts(MultipartFile image) {
        try {
            MultiValueMap<String, Object> requestBody = new LinkedMultiValueMap<>();
            requestBody.add("image", image.getResource());

            PythonImageSearchResponse response = restClient()
                    .post()
                    .uri(endpoint)
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(requestBody)
                    .retrieve()
                    .body(PythonImageSearchResponse.class);

            validateResponse(response);
            return response;
        } catch (ImageSearchUnavailableException exception) {
            throw exception;
        } catch (RestClientException exception) {
            throw new ImageSearchUnavailableException(SERVICE_UNAVAILABLE_MESSAGE, exception);
        }
    }

    private RestClient restClient() {
        Duration timeout = Duration.ofSeconds(Math.max(timeoutSeconds, 1));
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(timeout);
        requestFactory.setReadTimeout(timeout);
        return RestClient.builder()
                .baseUrl(pythonServiceUrl)
                .requestFactory(requestFactory)
                .build();
    }

    private void validateResponse(PythonImageSearchResponse response) {
        if (response == null
                || response.predictedLabel() == null
                || response.predictedLabel().isBlank()
                || response.confidence() == null
                || response.confidence().compareTo(BigDecimal.ZERO) < 0
                || response.confidence().compareTo(BigDecimal.ONE) > 0) {
            throw new ImageSearchUnavailableException(INVALID_RESPONSE_MESSAGE);
        }
    }
}
