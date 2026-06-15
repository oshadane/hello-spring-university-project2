CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE shop_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT NOT NULL,
    updated_by UUID REFERENCES users(id),
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_shop_settings_setting_key CHECK (setting_key IN (
        'SHOP_OPEN_STATUS',
        'SHOP_STATUS_MESSAGE',
        'SHOP_OPEN_TIME',
        'SHOP_CLOSE_TIME',
        'SHOP_TIMEZONE',
        'SHOP_CONTACT_NUMBER',
        'SHOP_ADDRESS',
        'APPOINTMENT_SLOT_DURATION_MINUTES'
    ))
);

CREATE INDEX idx_shop_settings_setting_key ON shop_settings(setting_key);
CREATE INDEX idx_shop_settings_updated_by ON shop_settings(updated_by);
