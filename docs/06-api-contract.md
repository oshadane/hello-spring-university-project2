# 06 - API Contract

## API Style

Use REST APIs.

Base path:

```text
/api
```

Response format should be consistent.

## Common Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

## Common Error Response

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

---

# 1. Auth APIs

## Register Customer

```http
POST /api/auth/register
```

Request:

```json
{
  "fullName": "Banuka Dilshan",
  "email": "banuka@example.com",
  "password": "StrongPassword123",
  "phone": "0771234567"
}
```

Response:

```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "userId": "uuid",
    "email": "banuka@example.com"
  }
}
```

## Login

```http
POST /api/auth/login
```

Request:

```json
{
  "email": "banuka@example.com",
  "password": "StrongPassword123"
}
```

Response:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "jwt-token",
    "refreshToken": "refresh-token",
    "role": "CUSTOMER"
  }
}
```

## Refresh Token

```http
POST /api/auth/refresh-token
```

## Get Current User

```http
GET /api/me
```

Response:

```json
{
  "success": true,
  "message": "Current user retrieved successfully",
  "data": {
    "id": "uuid",
    "fullName": "Banuka Dilshan",
    "email": "banuka@example.com",
    "phone": "0771234567",
    "role": "CUSTOMER",
    "isActive": true,
    "emailVerifiedAt": null,
    "lastLoginAt": "2026-06-18T10:30:00",
    "createdAt": "2026-06-01T09:00:00",
    "updatedAt": "2026-06-18T10:30:00"
  }
}
```

## Update Current User

```http
PATCH /api/me
```

Customer-safe profile update. The backend reads the user from the Bearer token. Do not send `customerId`, role, password, token, or account status fields.

Role:

```text
CUSTOMER
```

Request:

```json
{
  "fullName": "Banuka Dilshan",
  "phone": "0771234567"
}
```

Response:

```json
{
  "success": true,
  "message": "Account details updated successfully",
  "data": {
    "id": "uuid",
    "fullName": "Banuka Dilshan",
    "email": "banuka@example.com",
    "phone": "0771234567",
    "role": "CUSTOMER",
    "isActive": true,
    "emailVerifiedAt": null,
    "lastLoginAt": "2026-06-18T10:30:00",
    "createdAt": "2026-06-01T09:00:00",
    "updatedAt": "2026-06-18T10:45:00"
  }
}
```

---

# 2. Product APIs

## Get Public Products

```http
GET /api/products
```

Query parameters:

```text
category
size
color
minPrice
maxPrice
keyword
page
size
sort
```

## Get Product By ID

```http
GET /api/products/{productId}
```

## Get Product By SKU

```http
GET /api/products/sku/{sku}
```

Used by QR scanning.

## Create Product

Allowed roles:

```text
OWNER, STOCK_MANAGER
```

```http
POST /api/admin/products
```

## Get Admin Products

Allowed roles:

```text
OWNER, STOCK_MANAGER
```

```http
GET /api/admin/products
```

Query parameters:

```text
categoryId
status
keyword
page
size
sort
```

Use this endpoint for admin product management, including deactivated products.

Request:

```json
{
  "name": "Floral Summer Dress",
  "description": "Lightweight floral dress",
  "categoryId": "uuid",
  "basePrice": 4500.00,
  "variants": [
    {
      "sku": "HS-DRS-0001-S-RED",
      "size": "S",
      "color": "Red",
      "price": 4500.00,
      "availableQuantity": 5
    }
  ]
}
```

## Update Product

```http
PUT /api/admin/products/{productId}
```

## Deactivate Product

```http
DELETE /api/admin/products/{productId}
```

Soft-deletes the product by setting product status to `DEACTIVATED`, product `isActive` to false, and variant `isActive` to false.

## Reactivate Product

```http
POST /api/admin/products/{productId}/reactivate
```

Reactivates a soft-deleted product by setting product status to `ACTIVE`, product `isActive` to true, and variant `isActive` to true.

---

# 3. Inventory APIs

Allowed roles:

```text
OWNER, STOCK_MANAGER
```

## Add Stock

```http
POST /api/inventory/stock-in
```

Request:

```json
{
  "variantId": "uuid",
  "quantity": 10,
  "reason": "New stock batch"
}
```

## Mark Damaged

```http
POST /api/inventory/mark-damaged
```

Request:

```json
{
  "variantId": "uuid",
  "quantity": 1,
  "reason": "Damaged during display"
}
```

## Adjust Stock

```http
POST /api/inventory/adjust
```

Request:

```json
{
  "variantId": "uuid",
  "newAvailableQuantity": 8,
  "reason": "Manual correction after stock count"
}
```

## Update Variant Quantities

```http
POST /api/inventory/variant-quantities
```

Request:

```json
{
  "variantId": "uuid",
  "availableQuantity": 8,
  "damagedQuantity": 1,
  "reservedQuantity": 0,
  "lowStockThreshold": 2,
  "reason": "Manual correction after stock count"
}
```

Use this for post-creation variant-level quantity corrections. Product update APIs must not mutate these inventory quantity columns.

## Get Stock Movements

```http
GET /api/inventory/movements
```

Query parameters:

```text
variantId
movementType
fromDate
toDate
page
size
```

---

# 4. Favorite APIs

Allowed roles:

```text
CUSTOMER
```

## Add Favorite

```http
POST /api/favorites/{variantId}
```

## Get My Favorites

```http
GET /api/favorites
```

## Remove Favorite

```http
DELETE /api/favorites/{variantId}
```

---

# 5. Appointment APIs

Allowed roles:

```text
CUSTOMER
```

## Get Available Time Slots

```http
GET /api/appointments/available-slots
```

Query:

```text
date=2026-06-10
```

## Book Appointment

```http
POST /api/appointments
```

Request:

```json
{
  "appointmentDate": "2026-06-10",
  "startTime": "10:00",
  "endTime": "10:30",
  "notes": "I want to check dresses and jackets"
}
```

## Get My Appointments

```http
GET /api/appointments/my
```

## Cancel Appointment

```http
POST /api/appointments/{appointmentId}/cancel
```

---

# 6. QR APIs

Allowed roles:

```text
OWNER, STOCK_MANAGER
```

## Generate QR Code

```http
POST /api/qr/generate/{variantId}
```

Response:

```json
{
  "success": true,
  "message": "QR code generated",
  "data": {
    "variantId": "uuid",
    "sku": "HS-DRS-0001-S-RED",
    "qrContent": "https://hello-spring.local/product/sku/HS-DRS-0001-S-RED",
    "qrImageUrl": "https://..."
  }
}
```

## Download QR Code

```http
GET /api/qr/{variantId}/download
```

## Resolve QR SKU

Public or authenticated:

```http
GET /api/products/sku/{sku}
```

---

# 7. Mobile APIs

## Get Shop Status

```http
GET /api/shop/status
```

Response:

```json
{
  "success": true,
  "data": {
    "isOpen": true,
    "message": "Shop is open",
    "openTime": "09:00",
    "closeTime": "18:00"
  }
}
```

## Save Scanned Item

Allowed roles:

```text
CUSTOMER
```

```http
POST /api/mobile/scan/save
```

Request:

```json
{
  "sku": "HS-DRS-0001-S-RED"
}
```

Behavior:

- Find product variant by SKU.
- Save to customer's favourites or scanned items list.
- Return product details.

---

# 8. Chatbot APIs

## Ask Chatbot

```http
POST /api/ai/chat
```

Request:

```json
{
  "message": "Do you have red dresses in medium size?",
  "sessionId": "optional-session-id"
}
```

Response:

```json
{
  "success": true,
  "data": {
    "reply": "Yes, we currently have...",
    "sessionId": "chat-session-id"
  }
}
```

Rules:

- Backend retrieves product context.
- Backend calls Groq or DeepSeek.
- Frontend never calls AI provider directly.

---

# 9. Image Search APIs

## Upload Image for Similar Product Search

```http
POST /api/ai/image-search
Content-Type: multipart/form-data
```

Form field:

```text
image
```

Response:

```json
{
  "success": true,
  "data": {
    "predictedCategory": "Dress",
    "confidence": 0.91,
    "recommendedProducts": []
  }
}
```

Flow:

- Spring Boot receives image.
- Spring Boot calls Python AI image classifier.
- Python returns category and confidence.
- Spring Boot searches products by category.
- Spring Boot returns recommended products.

---

# 10. Owner/Admin APIs

## Create Stock Manager

```http
POST /api/admin/staff
```

Allowed roles:

```text
OWNER
```

Request:

```json
{
  "fullName": "Stock Manager Name",
  "email": "stock@example.com",
  "password": "TemporaryPassword123",
  "phone": "0771234567"
}
```

## Deactivate User

```http
PUT /api/admin/users/{userId}/deactivate
```

## Update Shop Status

```http
PUT /api/admin/shop/status
```

Request:

```json
{
  "isOpen": true,
  "message": "Shop is open today"
}
```

## Get Dashboard Summary

```http
GET /api/admin/dashboard/summary
```
