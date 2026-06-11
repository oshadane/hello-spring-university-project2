package com.hellospring.auth.security;

import static org.assertj.core.api.Assertions.assertThat;

import com.hellospring.user.entity.Role;
import com.hellospring.user.entity.User;
import org.junit.jupiter.api.Test;

class CustomUserDetailsTest {

    @Test
    void mapsRoleAndActiveStateToSpringSecurity() {
        User user = User.builder()
                .email("owner@example.com")
                .passwordHash("hash")
                .role(Role.OWNER)
                .isActive(Boolean.TRUE)
                .build();

        CustomUserDetails details = new CustomUserDetails(user);

        assertThat(details.getUsername()).isEqualTo(user.getEmail());
        assertThat(details.getPassword()).isEqualTo(user.getPasswordHash());
        assertThat(details.getAuthorities()).extracting("authority").containsExactly("ROLE_OWNER");
        assertThat(details.isEnabled()).isTrue();
    }
}
