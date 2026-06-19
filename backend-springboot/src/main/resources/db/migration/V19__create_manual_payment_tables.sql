CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id),
    customer_id UUID NOT NULL REFERENCES users(id),
    payment_method VARCHAR(40) NOT NULL CHECK (payment_method IN ('CASH_ON_DELIVERY', 'BANK_TRANSFER')),
    status VARCHAR(40) NOT NULL CHECK (status IN ('PENDING', 'AWAITING_BANK_TRANSFER', 'BANK_TRANSFER_SUBMITTED', 'VERIFIED', 'REJECTED', 'CASH_ON_DELIVERY', 'CANCELLED')),
    amount NUMERIC(12,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'LKR',
    bank_transfer_reference VARCHAR(150),
    bank_slip_image_url TEXT,
    admin_note TEXT,
    rejection_reason TEXT,
    verified_by UUID REFERENCES users(id),
    verified_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    cancelled_at TIMESTAMP
);

CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_customer_id ON payments(customer_id);
CREATE INDEX idx_payments_payment_method ON payments(payment_method);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_created_at ON payments(created_at);
CREATE INDEX idx_payments_verified_by ON payments(verified_by);

CREATE UNIQUE INDEX idx_payments_unique_active_order ON payments(order_id) WHERE status != 'CANCELLED';
