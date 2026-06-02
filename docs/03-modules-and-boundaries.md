# 03 - Modules and Boundaries

## Purpose

This document defines the major backend modules and their responsibilities.

The goal is to prevent the codebase from becoming messy.

Each module should own its own business logic.

## Module List

```text
auth
user
product
inventory
favorite
appointment
qr
notification
chatbot
image_search
dashboard
common
```

---

# 1. Auth Module

## Responsibility

Handles authentication and token management.

## Owns

- Login.
- Registration.
- JWT generation.
- Refresh token handling.
- Password hashing.
- Password reset request.
- Current user lookup.

## Should Not Own

- Product logic.
- Inventory logic.
- Appointment logic.
- Dashboard analytics.

## Example Classes

```text
AuthController
AuthService
JwtService
RefreshTokenService
PasswordResetService
LoginRequest
RegisterRequest
AuthResponse
```

---

# 2. User Module

## Responsibility

Handles user accounts and roles.

## Owns

- User entity.
- Role entity/enum.
- User profile.
- Staff account management.
- Account activation/deactivation.

## Should Not Own

- Authentication token generation.
- Product stock updates.
- Appointment scheduling logic.

## Example Classes

```text
User
Role
UserRepository
UserService
UserController
StaffManagementController
```

---

# 3. Product Module

## Responsibility

Handles product catalogue data.

## Owns

- Product details.
- Categories.
- Product images.
- Product variants.
- Public product browsing.

## Should Not Own

- Stock movement business logic.
- Damaged stock calculation.
- Favourite list logic.
- Appointment logic.

## Important Rule

A product is not the same as stock.

Product example:

```text
Floral Summer Dress
```

Variant examples:

```text
Floral Summer Dress - Red - Small
Floral Summer Dress - Red - Medium
Floral Summer Dress - Blue - Small
```

## Example Classes

```text
Product
ProductVariant
Category
ProductImage
ProductController
ProductService
ProductRepository
ProductVariantRepository
```

---

# 4. Inventory Module

## Responsibility

Handles stock quantity and stock changes.

## Owns

- Stock movement.
- Stock adjustment.
- Damaged item marking.
- Available quantity calculation.
- Inventory audit history.

## Should Not Own

- Product description.
- Customer favourites.
- Appointment creation.
- User management.

## Example Stock Movement Types

```text
STOCK_IN
STOCK_OUT
DAMAGED
ADJUSTMENT
RETURNED
```

## Example Classes

```text
StockMovement
StockMovementType
InventoryService
InventoryController
StockMovementRepository
```

---

# 5. Favorite Module

## Responsibility

Handles customer saved items.

## Owns

- Add product/variant to favourites.
- Remove from favourites.
- View customer favourites.
- Sync favourites between web and mobile.

## Should Not Own

- Product data editing.
- Stock quantity updates.
- Appointment notification sending.

## Example Classes

```text
Favorite
FavoriteService
FavoriteController
FavoriteRepository
```

---

# 6. Appointment Module

## Responsibility

Handles in-store visit bookings.

## Owns

- Appointment creation.
- Time slot availability.
- Customer appointment list.
- Appointment cancellation.
- Appointment status.

## Should Not Own

- Email sending implementation.
- Product stock calculation.
- Favourite management.

## Communication

Appointment module can ask:

```text
notification module -> send appointment confirmation
favorite module -> retrieve customer's favourite items
inventory module -> check current favourite item stock status
```

## Example Classes

```text
Appointment
AppointmentStatus
AppointmentService
AppointmentController
AppointmentRepository
TimeSlotService
```

---

# 7. QR Module

## Responsibility

Handles QR code generation and QR code lookup.

## Owns

- QR generation.
- QR image export.
- QR lookup by SKU.
- Printable QR code response.

## Should Not Own

- Product creation.
- Stock management.
- Customer saved item logic.

## Important Rule

QR code should store a stable reference such as SKU or product URL, not full product data.

## Example Classes

```text
QrCodeService
QrCodeController
QrCodeResponse
```

---

# 8. Notification Module

## Responsibility

Handles emails and notification logs.

## Owns

- Email sending.
- Appointment confirmation email.
- Appointment reminder email.
- Stock status change notification.
- Notification logs.

## Should Not Own

- Appointment booking rules.
- Favourite list ownership.
- Product management.

## Example Classes

```text
EmailService
AppointmentReminderJob
NotificationLog
NotificationService
NotificationRepository
```

---

# 9. Chatbot Module

## Responsibility

Handles AI chatbot requests.

## Owns

- Chat request endpoint.
- Product context retrieval.
- Prompt construction.
- LLM provider client.
- Safe chatbot response rules.

## Should Not Own

- Product CRUD.
- Inventory update.
- User management.

## Example Classes

```text
ChatbotController
ChatbotService
ProductContextBuilder
GroqClient
DeepSeekClient
ChatRequest
ChatResponse
```

---

# 10. Image Search Module

## Responsibility

Handles image-based product recommendation orchestration.

## Owns

- Image upload endpoint.
- Calling Python AI image service.
- Mapping predicted category to products.
- Returning similar product recommendations.

## Should Not Own

- Training ML model.
- Product CRUD.
- Inventory update.

## Example Classes

```text
ImageSearchController
ImageSearchService
PythonImageClassifierClient
ImageSearchResponse
```

---

# 11. Dashboard Module

## Responsibility

Handles analytics and summarized reports.

## Owns

- Sales overview.
- Inventory trends.
- Low stock summary.
- Appointment summary.
- Admin dashboard response objects.

## Should Not Own

- Raw product CRUD.
- Raw inventory mutation.
- User authentication.

## Example Classes

```text
DashboardController
DashboardService
SalesAnalyticsResponse
InventorySummaryResponse
```

---

# 12. Common Module

## Responsibility

Shared technical code only.

## Owns

- Global exception handling.
- API response wrapper.
- Common validation helpers.
- Security configuration.
- Constants.
- Base entity fields.

## Should Not Own

Business logic.

## Example Classes

```text
GlobalExceptionHandler
ApiResponse
ErrorResponse
BaseEntity
SecurityConfig
CorsConfig
```

