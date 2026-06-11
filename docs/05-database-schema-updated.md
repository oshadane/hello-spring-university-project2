# 05 - Database Schema

## Database

Use PostgreSQL.

Recommended extension for UUID generation:

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
```

---

## Naming Rules

- Table names: lowercase snake_case.
- Column names: lowercase snake_case.
- Primary key: `id`.
- Foreign key: `<table>_id`.
- Use UUID consistently for public-facing entities.
- Use `TIMESTAMP` for date-time values. In production, `TIMESTAMPTZ` is better if the system handles multiple time zones.

---

## Common Columns

Important tables should include:

```text
id
created_at
updated_at
created_by
updated_by
is_active
```

Not every join table or log table needs all audit fields.

---

# 1. users

Stores all system users: Owner, Stock Manager, and Customer.

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    role VARCHAR(30) NOT NULL CHECK (role IN ('OWNER', 'STOCK_MANAGER', 'CUSTOMER')),
    email_verified_at TIMESTAMP,
    last_login_at TIMESTAMP,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Allowed roles:

```text
OWNER
STOCK_MANAGER
CUSTOMER
```

Important rule:

- Stock Managers must not be allowed to access customer personal data. This is mainly enforced at service/controller level using Spring Security, but the database keeps all users in one table for authentication simplicity.

---

# 2. email_verification_tokens

Needed because the proposal says registered customers receive email confirmations.

```sql
CREATE TABLE email_verification_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

# 3. password_reset_tokens

Needed for password recovery.

```sql
CREATE TABLE password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

# 4. refresh_tokens

Needed if JWT refresh tokens are used.

```sql
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    revoked_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

# 5. categories

Stores product categories such as dress, shirt, skirt, trouser, jacket, and accessories.

```sql
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

# 6. size_charts

Needed for the AI chatbot's size assistance.

```sql
CREATE TABLE size_charts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL,
    category_id UUID REFERENCES categories(id),
    region VARCHAR(30),
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Example regions:

```text
UK
US
EU
GENERAL
```

---

# 7. size_chart_entries

Stores detailed measurements for each size.

```sql
CREATE TABLE size_chart_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    size_chart_id UUID NOT NULL REFERENCES size_charts(id),
    size_label VARCHAR(30) NOT NULL,
    bust_cm NUMERIC(6,2),
    waist_cm NUMERIC(6,2),
    hip_cm NUMERIC(6,2),
    shoulder_cm NUMERIC(6,2),
    length_cm NUMERIC(6,2),
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(size_chart_id, size_label)
);
```

Important:

- This allows the chatbot to answer size questions using real store data instead of guessing.

---

# 8. products

Represents a main product listing.

```sql
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES categories(id),
    size_chart_id UUID REFERENCES size_charts(id),
    name VARCHAR(180) NOT NULL,
    description TEXT,
    base_price NUMERIC(10,2) NOT NULL,
    material VARCHAR(120),
    fit_type VARCHAR(80),
    target_gender VARCHAR(30),
    care_instructions TEXT,
    status VARCHAR(30) NOT NULL CHECK (status IN ('DRAFT', 'ACTIVE', 'OUT_OF_STOCK', 'DEACTIVATED')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Product statuses:

```text
DRAFT
ACTIVE
OUT_OF_STOCK
DEACTIVATED
```

Important:

- Do not store only one stock quantity in `products`.
- Fashion products need size/color/SKU-level variants.

---

# 9. product_variants

Represents size/color/SKU-level product stock.

```sql
CREATE TABLE product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id),
    sku VARCHAR(80) NOT NULL UNIQUE,
    size VARCHAR(30),
    color VARCHAR(50),
    price NUMERIC(10,2) NOT NULL,
    available_quantity INT NOT NULL DEFAULT 0 CHECK (available_quantity >= 0),
    damaged_quantity INT NOT NULL DEFAULT 0 CHECK (damaged_quantity >= 0),
    reserved_quantity INT NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
    low_stock_threshold INT NOT NULL DEFAULT 2 CHECK (low_stock_threshold >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Important:

- `available_quantity` = sellable quantity.
- `damaged_quantity` = quantity removed from sellable stock because of damage.
- `reserved_quantity` = items held during checkout or pending order confirmation.

---

# 10. product_images

```sql
CREATE TABLE product_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id),
    image_url TEXT NOT NULL,
    alt_text VARCHAR(180),
    sort_order INT NOT NULL DEFAULT 0,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

# 11. product_tags

Optional but useful for chatbot retrieval and similar-product recommendations.

```sql
CREATE TABLE product_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id),
    tag VARCHAR(80) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(product_id, tag)
);
```

Examples:

```text
summer
formal
casual
partywear
floral
cotton
```

---

# 12. stock_batches

Needed because the proposal says QR codes are generated for each new product or stock batch and should include stock entry date.

```sql
CREATE TABLE stock_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    variant_id UUID NOT NULL REFERENCES product_variants(id),
    batch_code VARCHAR(80) NOT NULL UNIQUE,
    stock_entry_date DATE NOT NULL,
    received_quantity INT NOT NULL CHECK (received_quantity > 0),
    available_quantity INT NOT NULL DEFAULT 0 CHECK (available_quantity >= 0),
    damaged_quantity INT NOT NULL DEFAULT 0 CHECK (damaged_quantity >= 0),
    supplier_name VARCHAR(150),
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Important:

- If your system does not need batch-level tracking, this table can be simplified.
- For the proposal, keeping it is better because QR tags include stock entry date.

---

# 13. carts

Needed for website checkout.

```sql
CREATE TABLE carts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES users(id),
    status VARCHAR(30) NOT NULL CHECK (status IN ('ACTIVE', 'CHECKED_OUT', 'ABANDONED')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

# 14. cart_items

```sql
CREATE TABLE cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
    variant_id UUID NOT NULL REFERENCES product_variants(id),
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(cart_id, variant_id)
);
```

---

# 15. orders

Needed because the proposal includes checkout, payment, and sales analytics.

```sql
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES users(id),
    order_number VARCHAR(50) NOT NULL UNIQUE,
    status VARCHAR(30) NOT NULL CHECK (status IN ('PENDING_PAYMENT', 'PAID', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'REFUNDED')),
    subtotal_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
    discount_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
    total_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
    customer_note TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Order statuses:

```text
PENDING_PAYMENT
PAID
CONFIRMED
CANCELLED
COMPLETED
REFUNDED
```

---

# 16. order_items

Stores purchased products at the time of order.

```sql
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    variant_id UUID NOT NULL REFERENCES product_variants(id),
    sku VARCHAR(80) NOT NULL,
    product_name VARCHAR(180) NOT NULL,
    size VARCHAR(30),
    color VARCHAR(50),
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10,2) NOT NULL,
    line_total NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Important:

- `sku`, `product_name`, `size`, `color`, and `unit_price` are copied into `order_items` so old orders remain correct even if product data changes later.

---

# 17. payments

Needed because Sprint 2 mentions checkout and payment.

```sql
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id),
    payment_method VARCHAR(50) NOT NULL,
    payment_status VARCHAR(30) NOT NULL CHECK (payment_status IN ('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED')),
    amount NUMERIC(10,2) NOT NULL,
    transaction_reference VARCHAR(150),
    paid_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Payment statuses:

```text
PENDING
SUCCESS
FAILED
REFUNDED
```

---

# 18. stock_movements

Stores all stock changes.

```sql
CREATE TABLE stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    variant_id UUID NOT NULL REFERENCES product_variants(id),
    stock_batch_id UUID REFERENCES stock_batches(id),
    order_item_id UUID REFERENCES order_items(id),
    movement_type VARCHAR(30) NOT NULL CHECK (movement_type IN ('STOCK_IN', 'STOCK_OUT', 'DAMAGED', 'ADJUSTMENT', 'RETURNED', 'RESERVED', 'RESERVATION_RELEASED')),
    quantity INT NOT NULL CHECK (quantity > 0),
    reason TEXT,
    performed_by UUID REFERENCES users(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Movement types:

```text
STOCK_IN
STOCK_OUT
DAMAGED
ADJUSTMENT
RETURNED
RESERVED
RESERVATION_RELEASED
```

Rules:

- `STOCK_IN` increases available quantity.
- `STOCK_OUT` decreases available quantity after successful checkout/order confirmation.
- `DAMAGED` decreases available quantity and increases damaged quantity.
- `ADJUSTMENT` manually corrects stock.
- `RETURNED` increases available quantity if the item is sellable.
- `RESERVED` moves quantity into reserved state during checkout.
- `RESERVATION_RELEASED` releases reserved stock after failed/cancelled checkout.

---

# 19. favorites

Stores customer saved items from website product pages or mobile QR scans.

```sql
CREATE TABLE favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES users(id),
    variant_id UUID NOT NULL REFERENCES product_variants(id),
    qr_code_id UUID,
    source VARCHAR(30) NOT NULL DEFAULT 'WEB' CHECK (source IN ('WEB', 'MOBILE_QR')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(customer_id, variant_id)
);
```

Important:

- `qr_code_id` is intentionally added as a nullable column first because `qr_codes` is created later.
- Add the foreign key after `qr_codes` is created.

---

# 20. qr_codes

Stores QR codes generated for product variants or stock batches.

```sql
CREATE TABLE qr_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    variant_id UUID NOT NULL REFERENCES product_variants(id),
    stock_batch_id UUID REFERENCES stock_batches(id),
    public_token VARCHAR(120) NOT NULL UNIQUE,
    qr_content TEXT NOT NULL,
    image_url TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REGENERATED', 'DEACTIVATED')),
    generated_by UUID REFERENCES users(id),
    printed_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

After creating `qr_codes`, add the missing foreign key to `favorites`:

```sql
ALTER TABLE favorites
ADD CONSTRAINT fk_favorites_qr_code
FOREIGN KEY (qr_code_id) REFERENCES qr_codes(id);
```

Recommended `qr_content`:

```text
https://hello-spring.local/product/sku/HS-DRS-0001?qr=PUBLIC_TOKEN
```

or:

```json
{"sku":"HS-DRS-0001","batch":"BATCH-001","stockEntryDate":"2026-05-22"}
```

Important:

- Do not expose internal UUIDs directly inside public QR content.
- Use `public_token` or SKU-based route instead.

---

# 21. qr_scan_logs

Useful for mobile app scan history, debugging, and analytics.

```sql
CREATE TABLE qr_scan_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    qr_code_id UUID REFERENCES qr_codes(id),
    customer_id UUID REFERENCES users(id),
    scanned_value TEXT NOT NULL,
    scan_result VARCHAR(30) NOT NULL CHECK (scan_result IN ('SUCCESS', 'INVALID', 'DEACTIVATED')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

# 22. appointment_slots

Stores available appointment time slots.

```sql
CREATE TABLE appointment_slots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slot_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    capacity INT NOT NULL DEFAULT 1 CHECK (capacity > 0),
    booked_count INT NOT NULL DEFAULT 0 CHECK (booked_count >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(slot_date, start_time, end_time)
);
```

Important:

- This table helps the customer select only available slots.
- `booked_count` must never exceed `capacity`; enforce this in the service layer or with a database trigger.

---

# 23. appointments

```sql
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES users(id),
    appointment_slot_id UUID REFERENCES appointment_slots(id),
    appointment_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status VARCHAR(30) NOT NULL CHECK (status IN ('BOOKED', 'CANCELLED', 'COMPLETED', 'NO_SHOW')),
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Appointment statuses:

```text
BOOKED
CANCELLED
COMPLETED
NO_SHOW
```

---

# 24. appointment_favorite_snapshots

Needed for the one-hour reminder email that says which favourite items went in/out of stock since the appointment was booked.

```sql
CREATE TABLE appointment_favorite_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    variant_id UUID NOT NULL REFERENCES product_variants(id),
    quantity_at_booking INT NOT NULL,
    in_stock_at_booking BOOLEAN NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(appointment_id, variant_id)
);
```

How to use:

- When the customer books an appointment, copy their current favourite item stock status into this table.
- One hour before the appointment, compare this snapshot with current `product_variants.available_quantity`.
- If `false -> true`, the item came back in stock.
- If `true -> false`, the item went out of stock.

---

# 25. notification_logs

Stores confirmation emails, password reset emails, appointment reminders, and stock-status reminder emails.

```sql
CREATE TABLE notification_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_user_id UUID REFERENCES users(id),
    appointment_id UUID REFERENCES appointments(id),
    order_id UUID REFERENCES orders(id),
    recipient_email VARCHAR(150) NOT NULL,
    notification_type VARCHAR(50) NOT NULL CHECK (notification_type IN ('REGISTRATION_CONFIRMATION', 'EMAIL_VERIFICATION', 'APPOINTMENT_CONFIRMATION', 'APPOINTMENT_REMINDER', 'STOCK_STATUS_REMINDER', 'PASSWORD_RESET', 'ORDER_CONFIRMATION', 'PAYMENT_RECEIPT')),
    subject VARCHAR(255) NOT NULL,
    body TEXT,
    status VARCHAR(30) NOT NULL CHECK (status IN ('PENDING', 'SENT', 'FAILED')),
    scheduled_for TIMESTAMP,
    sent_at TIMESTAMP,
    error_message TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Notification types:

```text
REGISTRATION_CONFIRMATION
EMAIL_VERIFICATION
APPOINTMENT_CONFIRMATION
APPOINTMENT_REMINDER
STOCK_STATUS_REMINDER
PASSWORD_RESET
ORDER_CONFIRMATION
PAYMENT_RECEIPT
```

Notification statuses:

```text
PENDING
SENT
FAILED
```

---

# 26. shop_settings

Stores mobile app settings and general shop configuration.

```sql
CREATE TABLE shop_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT NOT NULL,
    updated_by UUID REFERENCES users(id),
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Example setting keys:

```text
SHOP_OPEN_STATUS
SHOP_STATUS_MESSAGE
SHOP_OPEN_TIME
SHOP_CLOSE_TIME
SHOP_TIMEZONE
SHOP_CONTACT_NUMBER
SHOP_ADDRESS
APPOINTMENT_SLOT_DURATION_MINUTES
```

Important:

- `SHOP_OPEN_STATUS` can be used by the mobile app to display real-time open/closed status.

---

# 27. audit_logs

```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID,
    old_value TEXT,
    new_value TEXT,
    ip_address VARCHAR(80),
    user_agent TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Use this for:

- Stock changes.
- Product changes.
- Staff account changes.
- Customer account deactivation.
- Shop setting changes.
- QR generation events.
- Appointment status changes.
- Order/payment status changes.

---

# 28. chatbot_sessions

Stores chatbot conversation sessions.

```sql
CREATE TABLE chatbot_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    session_key VARCHAR(150) NOT NULL UNIQUE,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'ENDED')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

# 29. chatbot_messages

Stores user and assistant messages.

```sql
CREATE TABLE chatbot_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES chatbot_sessions(id) ON DELETE CASCADE,
    sender VARCHAR(20) NOT NULL CHECK (sender IN ('USER', 'ASSISTANT', 'SYSTEM')),
    message TEXT NOT NULL,
    provider VARCHAR(50),
    model_name VARCHAR(100),
    response_status VARCHAR(30),
    error_message TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Sender values:

```text
USER
ASSISTANT
SYSTEM
```

---

# 30. chatbot_retrieved_products

Optional but useful for RAG debugging. It stores which products were injected into the chatbot prompt.

```sql
CREATE TABLE chatbot_retrieved_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chatbot_message_id UUID NOT NULL REFERENCES chatbot_messages(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    variant_id UUID REFERENCES product_variants(id),
    relevance_score NUMERIC(6,4),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Important:

- This helps prove that chatbot answers were based on live catalogue data.

---

# 31. image_search_logs

Stores AI image classifier requests.

```sql
CREATE TABLE image_search_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    uploaded_image_url TEXT,
    predicted_category VARCHAR(100),
    confidence NUMERIC(5,4),
    status VARCHAR(30) NOT NULL DEFAULT 'SUCCESS' CHECK (status IN ('SUCCESS', 'FAILED', 'UNRECOGNIZED', 'UNSUPPORTED_FILE')),
    message TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

# 32. image_search_recommendations

Stores recommended products returned after an image classification.

```sql
CREATE TABLE image_search_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    image_search_log_id UUID NOT NULL REFERENCES image_search_logs(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    variant_id UUID REFERENCES product_variants(id),
    similarity_score NUMERIC(6,4),
    rank_order INT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Important:

- If the image classifier predicts `dress`, this table stores the recommended dress products shown to the customer.

---

# 33. Recommended Indexes

```sql
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_status ON products(status);

CREATE INDEX idx_product_variants_product_id ON product_variants(product_id);
CREATE INDEX idx_product_variants_sku ON product_variants(sku);

CREATE INDEX idx_stock_batches_variant_id ON stock_batches(variant_id);
CREATE INDEX idx_stock_movements_variant_id ON stock_movements(variant_id);
CREATE INDEX idx_stock_movements_created_at ON stock_movements(created_at);

CREATE INDEX idx_favorites_customer_id ON favorites(customer_id);
CREATE INDEX idx_favorites_variant_id ON favorites(variant_id);

CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);

CREATE INDEX idx_appointments_customer_id ON appointments(customer_id);
CREATE INDEX idx_appointments_date ON appointments(appointment_date);
CREATE INDEX idx_appointment_slots_date ON appointment_slots(slot_date);

CREATE INDEX idx_qr_codes_public_token ON qr_codes(public_token);
CREATE INDEX idx_qr_codes_variant_id ON qr_codes(variant_id);

CREATE INDEX idx_notification_logs_status ON notification_logs(status);
CREATE INDEX idx_notification_logs_scheduled_for ON notification_logs(scheduled_for);

CREATE INDEX idx_chatbot_sessions_user_id ON chatbot_sessions(user_id);
CREATE INDEX idx_image_search_logs_user_id ON image_search_logs(user_id);
```

---

# 34. Tables Not Needed Separately

The following features do not need separate tables at the first version:

## Guest / Viewer

A guest is simply an unauthenticated user. No database row is required.

## Sales Dashboard

Do not create a separate `sales_dashboard` table. Generate dashboard data from:

```text
orders
order_items
payments
stock_movements
product_variants
```

## Inventory Dashboard

Do not create a separate `inventory_dashboard` table. Generate inventory trends from:

```text
product_variants
stock_batches
stock_movements
```

---

# 35. Minimum Tables for First Development Sprint

If the team wants to avoid building everything at once, start with these tables:

```text
users
email_verification_tokens
password_reset_tokens
refresh_tokens
categories
products
product_variants
product_images
stock_batches
stock_movements
favorites
appointment_slots
appointments
appointment_favorite_snapshots
notification_logs
shop_settings
audit_logs
qr_codes
```

Then add checkout and AI-related tables in later sprints:

```text
carts
cart_items
orders
order_items
payments
size_charts
size_chart_entries
chatbot_sessions
chatbot_messages
chatbot_retrieved_products
image_search_logs
image_search_recommendations
qr_scan_logs
```
