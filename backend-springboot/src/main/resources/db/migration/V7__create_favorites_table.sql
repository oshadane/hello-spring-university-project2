CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES users(id),
    variant_id UUID NOT NULL REFERENCES product_variants(id),
    qr_code_id UUID REFERENCES qr_codes(id),
    source VARCHAR(30) NOT NULL DEFAULT 'WEB' CHECK (source IN ('WEB', 'MOBILE_QR')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(customer_id, variant_id)
);

CREATE INDEX idx_favorites_customer_id ON favorites(customer_id);
CREATE INDEX idx_favorites_variant_id ON favorites(variant_id);
CREATE INDEX idx_favorites_qr_code_id ON favorites(qr_code_id);
CREATE INDEX idx_favorites_source ON favorites(source);
