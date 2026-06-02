# 05 - Database Schema

## Database

Use PostgreSQL.

## Naming Rules

- Table names: lowercase snake_case.
- Column names: lowercase snake_case.
- Primary key: `id`.
- Foreign key: `<table>_id`.
- Use UUID or BIGSERIAL consistently.
- Recommended for this project: UUID for public-facing entities.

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

Not every join table needs all audit fields.

---

# 1. users

Stores all system users.

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    role VARCHAR(30) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);
```

Allowed roles:

```text
OWNER
STOCK_MANAGER
CUSTOMER
```

---

# 2. categories

```sql
CREATE TABLE categories (
    id UUID PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);
```

---

# 3. products

Represents a main product listing.

```sql
CREATE TABLE products (
    id UUID PRIMARY KEY,
    category_id UUID REFERENCES categories(id),
    name VARCHAR(180) NOT NULL,
    description TEXT,
    base_price NUMERIC(10,2) NOT NULL,
    status VARCHAR(30) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);
```

Product statuses:

```text
DRAFT
ACTIVE
OUT_OF_STOCK
DEACTIVATED
```

---

# 4. product_variants

Represents size/color/SKU-level product stock.

```sql
CREATE TABLE product_variants (
    id UUID PRIMARY KEY,
    product_id UUID NOT NULL REFERENCES products(id),
    sku VARCHAR(80) NOT NULL UNIQUE,
    size VARCHAR(30),
    color VARCHAR(50),
    price NUMERIC(10,2) NOT NULL,
    available_quantity INT NOT NULL DEFAULT 0,
    damaged_quantity INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);
```

Important:

Do not store only one stock quantity in `products`.

Fashion products need variants.

---

# 5. product_images

```sql
CREATE TABLE product_images (
    id UUID PRIMARY KEY,
    product_id UUID NOT NULL REFERENCES products(id),
    image_url TEXT NOT NULL,
    alt_text VARCHAR(180),
    sort_order INT NOT NULL DEFAULT 0,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL
);
```

---

# 6. stock_movements

Stores all stock changes.

```sql
CREATE TABLE stock_movements (
    id UUID PRIMARY KEY,
    variant_id UUID NOT NULL REFERENCES product_variants(id),
    movement_type VARCHAR(30) NOT NULL,
    quantity INT NOT NULL,
    reason TEXT,
    performed_by UUID REFERENCES users(id),
    created_at TIMESTAMP NOT NULL
);
```

Movement types:

```text
STOCK_IN
STOCK_OUT
DAMAGED
ADJUSTMENT
RETURNED
```

Rules:

- `STOCK_IN` increases available quantity.
- `STOCK_OUT` decreases available quantity.
- `DAMAGED` decreases available quantity and increases damaged quantity.
- `ADJUSTMENT` manually corrects stock.
- `RETURNED` increases available quantity if item is sellable.

---

# 7. favorites

```sql
CREATE TABLE favorites (
    id UUID PRIMARY KEY,
    customer_id UUID NOT NULL REFERENCES users(id),
    variant_id UUID NOT NULL REFERENCES product_variants(id),
    created_at TIMESTAMP NOT NULL,
    UNIQUE(customer_id, variant_id)
);
```

---

# 8. appointments

```sql
CREATE TABLE appointments (
    id UUID PRIMARY KEY,
    customer_id UUID NOT NULL REFERENCES users(id),
    appointment_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status VARCHAR(30) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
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

# 9. notification_logs

```sql
CREATE TABLE notification_logs (
    id UUID PRIMARY KEY,
    recipient_user_id UUID REFERENCES users(id),
    recipient_email VARCHAR(150) NOT NULL,
    notification_type VARCHAR(50) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    status VARCHAR(30) NOT NULL,
    error_message TEXT,
    sent_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL
);
```

Notification types:

```text
REGISTRATION_CONFIRMATION
APPOINTMENT_CONFIRMATION
APPOINTMENT_REMINDER
STOCK_STATUS_REMINDER
PASSWORD_RESET
```

Notification status:

```text
PENDING
SENT
FAILED
```

---

# 10. qr_codes

```sql
CREATE TABLE qr_codes (
    id UUID PRIMARY KEY,
    variant_id UUID NOT NULL REFERENCES product_variants(id),
    qr_content TEXT NOT NULL,
    image_url TEXT,
    generated_by UUID REFERENCES users(id),
    created_at TIMESTAMP NOT NULL
);
```

Recommended `qr_content`:

```text
https://hello-spring.local/product/sku/HS-DRS-0001
```

or:

```json
{"sku":"HS-DRS-0001"}
```

---

# 11. shop_settings

```sql
CREATE TABLE shop_settings (
    id UUID PRIMARY KEY,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT NOT NULL,
    updated_by UUID REFERENCES users(id),
    updated_at TIMESTAMP NOT NULL
);
```

Example setting keys:

```text
SHOP_OPEN_STATUS
SHOP_OPEN_TIME
SHOP_CLOSE_TIME
SHOP_CONTACT_NUMBER
```

---

# 12. audit_logs

```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY,
    actor_user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID,
    old_value TEXT,
    new_value TEXT,
    created_at TIMESTAMP NOT NULL
);
```

Use this for:

- Stock changes.
- Product changes.
- Staff account changes.
- Shop setting changes.
- QR generation events.

---

# 13. chatbot_sessions

Optional table.

```sql
CREATE TABLE chatbot_sessions (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    session_key VARCHAR(150) NOT NULL,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);
```

---

# 14. chatbot_messages

Optional table.

```sql
CREATE TABLE chatbot_messages (
    id UUID PRIMARY KEY,
    session_id UUID REFERENCES chatbot_sessions(id),
    sender VARCHAR(20) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL
);
```

Sender values:

```text
USER
ASSISTANT
SYSTEM
```

---

# 15. image_search_logs

Optional but useful for demo and debugging.

```sql
CREATE TABLE image_search_logs (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    uploaded_image_url TEXT,
    predicted_category VARCHAR(100),
    confidence NUMERIC(5,4),
    created_at TIMESTAMP NOT NULL
);
```

