package com.hellospring.auth.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;

class SecurityConfigTest {

    @Test
    void corsConfigurationAllowsLocalFrontendRegistrationPreflight() {
        SecurityConfig securityConfig = new SecurityConfig(
                mock(JwtAuthenticationFilter.class),
                mock(CustomUserDetailsService.class));
        CorsConfigurationSource source = securityConfig.corsConfigurationSource(
                "http://localhost:3000,http://127.0.0.1:3000");
        MockHttpServletRequest request = new MockHttpServletRequest(HttpMethod.OPTIONS.name(), "/api/auth/register");

        CorsConfiguration configuration = source.getCorsConfiguration(request);

        assertThat(configuration).isNotNull();
        assertThat(configuration.checkOrigin("http://localhost:3000")).isEqualTo("http://localhost:3000");
        assertThat(configuration.checkHttpMethod(HttpMethod.POST)).contains(HttpMethod.POST);
        assertThat(configuration.checkHeaders(List.of("Content-Type"))).contains("Content-Type");
        assertThat(configuration.checkOrigin("http://malicious.example")).isNull();
    }
}
