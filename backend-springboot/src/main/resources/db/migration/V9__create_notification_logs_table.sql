CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE notification_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_user_id UUID REFERENCES users(id),
    appointment_id UUID REFERENCES appointments(id),
    recipient_email VARCHAR(150) NOT NULL,
    notification_type VARCHAR(50) NOT NULL CHECK (notification_type IN (
        'REGISTRATION_CONFIRMATION',
        'EMAIL_VERIFICATION',
        'APPOINTMENT_CONFIRMATION',
        'APPOINTMENT_REMINDER',
        'STOCK_STATUS_REMINDER',
        'PASSWORD_RESET',
        'ORDER_CONFIRMATION',
        'PAYMENT_RECEIPT'
    )),
    subject VARCHAR(255) NOT NULL,
    body TEXT,
    status VARCHAR(30) NOT NULL CHECK (status IN ('PENDING', 'SENT', 'FAILED')),
    scheduled_for TIMESTAMP,
    sent_at TIMESTAMP,
    error_message TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notification_logs_status ON notification_logs(status);
CREATE INDEX idx_notification_logs_scheduled_for ON notification_logs(scheduled_for);
CREATE INDEX idx_notification_logs_recipient_user_id ON notification_logs(recipient_user_id);
CREATE INDEX idx_notification_logs_appointment_id ON notification_logs(appointment_id);
CREATE INDEX idx_notification_logs_type ON notification_logs(notification_type);
