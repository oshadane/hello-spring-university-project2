package com.hellospring.shop.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hellospring.common.exception.BadRequestException;
import com.hellospring.shop.dto.ShopStatusResponse;
import com.hellospring.shop.dto.UpdateShopStatusRequest;
import com.hellospring.shop.entity.ShopSetting;
import com.hellospring.shop.entity.ShopSettingKey;
import com.hellospring.shop.mapper.ShopSettingsMapper;
import com.hellospring.shop.repository.ShopSettingsRepository;
import com.hellospring.user.entity.Role;
import com.hellospring.user.entity.User;
import com.hellospring.user.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

@ExtendWith(MockitoExtension.class)
class ShopSettingsServiceTest {

    @Mock
    private ShopSettingsRepository shopSettingsRepository;

    @Mock
    private UserRepository userRepository;

    private ShopSettingsService shopSettingsService;
    private User owner;

    @BeforeEach
    void setUp() {
        shopSettingsService = new ShopSettingsService(
                shopSettingsRepository,
                new ShopSettingsMapper(),
                userRepository);
        owner = user(Role.OWNER, "owner@example.com");
        authenticate(owner);
        lenient().when(userRepository.findByEmailAndIsActiveTrue(owner.getEmail())).thenReturn(Optional.of(owner));
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void missingSettingsReturnPublicDefaults() {
        when(shopSettingsRepository.findBySettingKeyIn(anyCollection())).thenReturn(List.of());

        ShopStatusResponse response = shopSettingsService.getShopStatus();

        assertThat(response.open()).isFalse();
        assertThat(response.message()).isEqualTo("Shop status is not available");
        assertThat(response.openTime()).isEqualTo("09:00");
        assertThat(response.closeTime()).isEqualTo("18:00");
        assertThat(response.timezone()).isEqualTo("Asia/Colombo");
        assertThat(response.contactNumber()).isEmpty();
        assertThat(response.address()).isEmpty();
        assertThat(response.appointmentSlotDurationMinutes()).isEqualTo(30);
        assertThat(response.updatedAt()).isNull();
    }

    @Test
    void partialUpdateChangesOnlyProvidedSetting() {
        ShopSetting openStatus = setting(ShopSettingKey.SHOP_OPEN_STATUS, "OPEN");
        ShopSetting message = setting(ShopSettingKey.SHOP_STATUS_MESSAGE, "Welcome");
        List<ShopSetting> settings = new ArrayList<>(List.of(openStatus, message));
        when(shopSettingsRepository.findBySettingKeyIn(anyCollection())).thenReturn(settings);

        ShopStatusResponse response = shopSettingsService.updateShopStatus(
                new UpdateShopStatusRequest(false, null, null, null, null, null, null, null));

        assertThat(response.open()).isFalse();
        assertThat(response.message()).isEqualTo("Welcome");
        assertThat(openStatus.getUpdatedBy()).isEqualTo(owner);
        assertThat(message.getUpdatedBy()).isNull();

        @SuppressWarnings("unchecked")
        ArgumentCaptor<Iterable<ShopSetting>> captor = ArgumentCaptor.forClass(Iterable.class);
        verify(shopSettingsRepository).saveAll(captor.capture());
        assertThat(captor.getValue())
                .extracting(ShopSetting::getSettingKey)
                .containsExactly(ShopSettingKey.SHOP_OPEN_STATUS);
    }

    @Test
    void updateCreatesMissingSettingRows() {
        List<ShopSetting> settings = new ArrayList<>();
        when(shopSettingsRepository.findBySettingKeyIn(anyCollection())).thenReturn(settings);
        when(shopSettingsRepository.saveAll(any())).thenAnswer(invocation -> {
            Iterable<ShopSetting> savedSettings = invocation.getArgument(0);
            savedSettings.forEach(settings::add);
            return settings;
        });

        ShopStatusResponse response = shopSettingsService.updateShopStatus(
                new UpdateShopStatusRequest(true, "Open today", null, null, null, null, null, null));

        assertThat(response.open()).isTrue();
        assertThat(response.message()).isEqualTo("Open today");
        assertThat(settings)
                .extracting(ShopSetting::getSettingKey)
                .containsExactlyInAnyOrder(ShopSettingKey.SHOP_OPEN_STATUS, ShopSettingKey.SHOP_STATUS_MESSAGE);
        assertThat(settings).allSatisfy(setting -> {
            assertThat(setting.getUpdatedBy()).isEqualTo(owner);
            assertThat(setting.getUpdatedAt()).isNotNull();
        });
    }

    @Test
    void invalidTimeIsRejected() {
        when(shopSettingsRepository.findBySettingKeyIn(anyCollection())).thenReturn(List.of());

        assertThatThrownBy(() -> shopSettingsService.updateShopStatus(
                new UpdateShopStatusRequest(null, null, "25:00", null, null, null, null, null)))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("openTime must use HH:mm format");
    }

    @Test
    void nonPositiveSlotDurationIsRejected() {
        when(shopSettingsRepository.findBySettingKeyIn(anyCollection())).thenReturn(List.of());

        assertThatThrownBy(() -> shopSettingsService.updateShopStatus(
                new UpdateShopStatusRequest(null, null, null, null, null, null, null, 0)))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("appointmentSlotDurationMinutes must be positive");
    }

    @Test
    void nonOwnerCannotUpdateSettings() {
        User customer = user(Role.CUSTOMER, "customer@example.com");
        authenticate(customer);
        when(userRepository.findByEmailAndIsActiveTrue(customer.getEmail())).thenReturn(Optional.of(customer));

        assertThatThrownBy(() -> shopSettingsService.updateShopStatus(
                new UpdateShopStatusRequest(true, null, null, null, null, null, null, null)))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessage("Access denied");
    }

    private ShopSetting setting(ShopSettingKey key, String value) {
        return ShopSetting.builder()
                .id(UUID.randomUUID())
                .settingKey(key)
                .settingValue(value)
                .updatedAt(LocalDateTime.now().minusMinutes(1))
                .build();
    }

    private User user(Role role, String email) {
        return User.builder()
                .id(UUID.randomUUID())
                .fullName(role.name())
                .email(email)
                .passwordHash("hash")
                .role(role)
                .isActive(true)
                .build();
    }

    private void authenticate(User user) {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(
                user.getEmail(),
                "credentials",
                List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()))));
    }
}
