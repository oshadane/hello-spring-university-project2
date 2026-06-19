package com.hellospring.auth.security;

import jakarta.servlet.http.HttpServletResponse;
import java.util.Arrays;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final CustomUserDetailsService customUserDetailsService;

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            AuthenticationProvider authenticationProvider,
            CorsConfigurationSource corsConfigurationSource)
            throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource))
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint((request, response, exception) ->
                                writeErrorResponse(response, HttpServletResponse.SC_UNAUTHORIZED, "Authentication required"))
                        .accessDeniedHandler((request, response, exception) ->
                                writeErrorResponse(response, HttpServletResponse.SC_FORBIDDEN, "Access denied")))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/register", "/api/auth/login", "/api/auth/refresh-token").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/chatbot/messages").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/image-search").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/products/**", "/api/categories", "/api/shop/status")
                        .permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/admin/products", "/api/admin/categories")
                        .hasAnyRole("OWNER", "STOCK_MANAGER")
                        .requestMatchers(HttpMethod.PUT, "/api/admin/products/**")
                        .hasAnyRole("OWNER", "STOCK_MANAGER")
                        .requestMatchers(HttpMethod.DELETE, "/api/admin/products/**")
                        .hasAnyRole("OWNER", "STOCK_MANAGER")
                        .requestMatchers("/api/inventory/**").hasAnyRole("OWNER", "STOCK_MANAGER")
                        .requestMatchers("/api/qr/**").hasAnyRole("OWNER", "STOCK_MANAGER")
                        .requestMatchers("/api/favorites", "/api/favorites/**").hasRole("CUSTOMER")
                        .requestMatchers("/api/cart", "/api/cart/**").hasRole("CUSTOMER")
                        .requestMatchers("/api/appointments", "/api/appointments/**").hasAnyRole("CUSTOMER", "OWNER")
                        .requestMatchers("/api/admin/appointment-slots").hasRole("OWNER")
                        .requestMatchers("/api/admin/notifications/**").hasRole("OWNER")
                        .requestMatchers("/api/admin/chatbot/**").hasRole("OWNER")
                        .requestMatchers("/api/admin/image-search/**").hasRole("OWNER")
                        .requestMatchers("/api/admin/dashboard/**").hasRole("OWNER")
                        .requestMatchers(HttpMethod.PUT, "/api/admin/shop/status").hasRole("OWNER")
                        .requestMatchers(HttpMethod.GET, "/api/chatbot/conversations/**").hasRole("CUSTOMER")
                        .requestMatchers("/api/image-search/my/logs").hasRole("CUSTOMER")
                        .requestMatchers("/api/admin/**").hasAnyRole("OWNER", "STOCK_MANAGER")
                        .requestMatchers("/api/me").authenticated()
                        .anyRequest().authenticated())
                .authenticationProvider(authenticationProvider)
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationProvider authenticationProvider(PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider authenticationProvider = new DaoAuthenticationProvider(customUserDetailsService);
        authenticationProvider.setPasswordEncoder(passwordEncoder);
        return authenticationProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origins:http://localhost:3000,http://127.0.0.1:3000}") String allowedOrigins) {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(parseCommaSeparatedValues(allowedOrigins));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setExposedHeaders(List.of("Authorization"));
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    private List<String> parseCommaSeparatedValues(String value) {
        return Arrays.stream(value.split(","))
                .map(String::trim)
                .filter(item -> !item.isBlank())
                .toList();
    }

    private void writeErrorResponse(HttpServletResponse response, int status, String message) throws java.io.IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.getWriter().write(
                "{\"success\":false,\"message\":\"" + message + "\",\"errors\":[]}");
    }
}
