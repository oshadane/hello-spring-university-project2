CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE qr_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    variant_id UUID NOT NULL REFERENCES product_variants(id),
    public_token VARCHAR(120) NOT NULL UNIQUE,
    qr_content TEXT NOT NULL,
    image_url TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REGENERATED', 'DEACTIVATED')),
    generated_by UUID REFERENCES users(id),
    printed_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_qr_codes_public_token ON qr_codes(public_token);
CREATE INDEX idx_qr_codes_variant_id ON qr_codes(variant_id);
CREATE INDEX idx_qr_codes_status ON qr_codes(status);
