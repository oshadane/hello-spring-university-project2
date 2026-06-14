CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    variant_id UUID NOT NULL REFERENCES product_variants(id),
    movement_type VARCHAR(30) NOT NULL CHECK (movement_type IN ('STOCK_IN', 'STOCK_OUT', 'DAMAGED', 'ADJUSTMENT', 'RETURNED', 'RESERVED', 'RESERVATION_RELEASED')),
    quantity INT NOT NULL CHECK (quantity > 0),
    reason TEXT,
    performed_by UUID REFERENCES users(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_stock_movements_variant_id ON stock_movements(variant_id);
CREATE INDEX idx_stock_movements_created_at ON stock_movements(created_at);
CREATE INDEX idx_stock_movements_movement_type ON stock_movements(movement_type);
