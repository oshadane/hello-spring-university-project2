# 10 - Ready-to-Use Agent Prompts

Use these prompts with Codex or any coding agent.

---

# Prompt 1 - Inspect Project

```text
Inspect the current project structure.

Compare it with the required architecture in:
- docs/02-architecture.md
- docs/03-modules-and-boundaries.md
- docs/07-coding-standards.md

Do not modify code yet.

Report:
1. Current structure.
2. Missing folders.
3. Any architecture violations.
4. Recommended next steps.
```

---

# Prompt 2 - Create Backend Base Structure

```text
Create the initial Spring Boot backend package structure for the Hello Spring project.

Follow:
- docs/02-architecture.md
- docs/03-modules-and-boundaries.md
- docs/07-coding-standards.md

Create module packages:
auth, user, product, inventory, favorite, appointment, qr, notification, chatbot, image_search, dashboard, common.

Inside each module, create only necessary placeholder package directories.

Do not implement business logic yet.
```

---

# Prompt 3 - Implement Auth Module

```text
Implement the auth and user foundation only.

Follow:
- docs/04-role-permissions.md
- docs/05-database-schema.md
- docs/06-api-contract.md
- docs/07-coding-standards.md

Create:
- User entity
- Role enum
- UserRepository
- AuthController
- AuthService
- JwtService
- RegisterRequest
- LoginRequest
- AuthResponse
- CurrentUserResponse
- Password hashing with BCrypt
- Basic JWT authentication filter
- Security configuration

Do not implement product, inventory, appointment, or AI modules.
```

---

# Prompt 4 - Implement Product Module

```text
Implement the product module only.

Follow:
- docs/03-modules-and-boundaries.md
- docs/05-database-schema.md
- docs/06-api-contract.md
- docs/07-coding-standards.md

Create:
- Category entity
- Product entity
- ProductVariant entity
- ProductImage entity
- Repositories
- DTOs
- Mapper
- ProductService
- ProductController

Endpoints:
- GET /api/products
- GET /api/products/{productId}
- GET /api/products/sku/{sku}
- POST /api/admin/products
- PUT /api/admin/products/{productId}
- DELETE /api/admin/products/{productId}

Use role rules from docs/04-role-permissions.md.

Do not modify unrelated modules.
```

---

# Prompt 5 - Implement Inventory Module

```text
Implement the inventory module only.

Follow:
- docs/03-modules-and-boundaries.md
- docs/05-database-schema.md
- docs/06-api-contract.md
- docs/07-coding-standards.md

Create:
- StockMovement entity
- StockMovementType enum
- StockMovementRepository
- InventoryService
- InventoryController
- Request/response DTOs

Endpoints:
- POST /api/inventory/stock-in
- POST /api/inventory/mark-damaged
- POST /api/inventory/adjust
- GET /api/inventory/movements

Rules:
- STOCK_IN increases available quantity.
- DAMAGED decreases available quantity and increases damaged quantity.
- ADJUSTMENT sets available quantity to requested value with audit reason.
- Only OWNER and STOCK_MANAGER can access these endpoints.

Do not implement QR or appointment in this task.
```

---

# Prompt 6 - Implement QR Module

```text
Implement the QR module only.

Follow:
- docs/03-modules-and-boundaries.md
- docs/05-database-schema.md
- docs/06-api-contract.md

Use ZXing for QR generation.

Create:
- QrCode entity
- QrCodeRepository
- QrCodeService
- QrCodeController
- DTOs

Endpoints:
- POST /api/qr/generate/{variantId}
- GET /api/qr/{variantId}/download

Important:
QR content must contain SKU or product URL with SKU.
Do not encode full product details, price, or stock quantity.

Only OWNER and STOCK_MANAGER can generate/download QR codes.
```

---

# Prompt 7 - Implement Favorite Module

```text
Implement the favorite module only.

Follow:
- docs/03-modules-and-boundaries.md
- docs/05-database-schema.md
- docs/06-api-contract.md
- docs/04-role-permissions.md

Create:
- Favorite entity
- FavoriteRepository
- FavoriteService
- FavoriteController
- DTOs

Endpoints:
- POST /api/favorites/{variantId}
- GET /api/favorites
- DELETE /api/favorites/{variantId}

Rules:
- Only CUSTOMER can manage favourites.
- Customer can only view their own favourites.
- Do not expose other customer data.
```

---

# Prompt 8 - Implement Appointment Module

```text
Implement the appointment module only.

Follow:
- docs/03-modules-and-boundaries.md
- docs/05-database-schema.md
- docs/06-api-contract.md

Create:
- Appointment entity
- AppointmentStatus enum
- AppointmentRepository
- AppointmentService
- AppointmentController
- DTOs

Endpoints:
- GET /api/appointments/available-slots
- POST /api/appointments
- GET /api/appointments/my
- POST /api/appointments/{appointmentId}/cancel

Rules:
- Only CUSTOMER can book and view own appointments.
- Owner can view appointment summaries later through dashboard.
- Appointment module should call NotificationService for confirmation email, but do not implement full email logic unless notification module exists.
```

---

# Prompt 9 - Implement Chatbot Module

```text
Implement the chatbot backend module only.

Follow:
- docs/02-architecture.md
- docs/03-modules-and-boundaries.md
- docs/06-api-contract.md
- docs/08-codex-agent-rules.md

Create:
- ChatbotController
- ChatbotService
- ProductContextBuilder
- LlmClient interface
- GroqClient implementation
- ChatRequest
- ChatResponse

Endpoint:
- POST /api/ai/chat

Rules:
- Backend must retrieve live product catalogue context.
- Backend must call AI provider.
- Frontend must not call AI provider directly.
- Chatbot must not guess price, stock, or availability.
- API keys must come from environment variables.
```

---

# Prompt 10 - Implement Image Search Integration

```text
Implement the Spring Boot image_search module only.

Follow:
- docs/02-architecture.md
- docs/03-modules-and-boundaries.md
- docs/06-api-contract.md

Create:
- ImageSearchController
- ImageSearchService
- PythonImageClassifierClient
- ImageSearchResponse
- ImageSearchLog entity if database migration exists

Endpoint:
- POST /api/ai/image-search

Rules:
- Accept multipart image upload.
- Send image to Python AI service.
- Receive predicted category and confidence.
- Query product module for products in that category.
- Return recommended products.
- Do not train model in Spring Boot.
```

