package com.hellospring.shop.repository;

import com.hellospring.shop.entity.ShopSetting;
import com.hellospring.shop.entity.ShopSettingKey;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShopSettingsRepository extends JpaRepository<ShopSetting, UUID> {

    Optional<ShopSetting> findBySettingKey(ShopSettingKey settingKey);

    List<ShopSetting> findBySettingKeyIn(Collection<ShopSettingKey> settingKeys);

    boolean existsBySettingKey(ShopSettingKey settingKey);
}
