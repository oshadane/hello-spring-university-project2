CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE image_search_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES users(id),
    guest_session_id VARCHAR(100),
    original_filename VARCHAR(255),
    content_type VARCHAR(100),
    file_size_bytes BIGINT,
    predicted_label VARCHAR(150),
    confidence NUMERIC(5,4),
    status VARCHAR(30) NOT NULL CHECK (status IN ('SUCCESS', 'FAILED')),
    error_message TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_image_search_logs_customer_id ON image_search_logs(customer_id);
CREATE INDEX idx_image_search_logs_guest_session_id ON image_search_logs(guest_session_id);
CREATE INDEX idx_image_search_logs_status ON image_search_logs(status);
CREATE INDEX idx_image_search_logs_predicted_label ON image_search_logs(predicted_label);
CREATE INDEX idx_image_search_logs_created_at ON image_search_logs(created_at);
