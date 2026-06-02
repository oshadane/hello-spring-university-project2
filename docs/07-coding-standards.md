# 07 - Coding Standards

## General Principle

The code should be clear, maintainable, testable, and easy for the team to continue.

Do not write clever code when simple code is enough.

---

# Backend - Spring Boot Standards

## Package Structure

Use module-first structure:

```text
com.hellospring.product
com.hellospring.inventory
com.hellospring.appointment
```

Avoid generic top-level folders like:

```text
controller
service
repository
entity
```

because they become messy in large projects.

## Layering Inside Each Module

Each module should use:

```text
controller
service
repository
entity
dto
mapper
```

Controller:

- Handles HTTP request/response.
- Validates request body using DTO validation.
- Calls service.
- Does not contain business logic.

Service:

- Contains business rules.
- Handles transactions.
- Coordinates repositories and other module services.

Repository:

- Handles database access.
- Should not contain business rules.

Entity:

- Represents database table.
- Should not be returned directly from API.

DTO:

- Used for request and response objects.
- Never expose entity directly.

Mapper:

- Converts entity to DTO and DTO to entity.
- Can be manual at first.
- MapStruct can be used later if needed.

---

# Naming Rules

## Classes

```text
ProductController
ProductService
ProductRepository
ProductResponse
CreateProductRequest
UpdateProductRequest
```

## Methods

Use descriptive names:

Good:

```java
markVariantAsDamaged()
getAvailableProductVariants()
createCustomerAppointment()
```

Bad:

```java
process()
handle()
doStuff()
manageData()
```

## Variables

Good:

```java
availableQuantity
customerId
appointmentDate
productVariant
```

Bad:

```java
x
data
obj
temp
```

---

# API Response Rules

Use consistent API response wrapper.

Example:

```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {}
}
```

Do not return random response structures in different controllers.

---

# Validation Rules

Use DTO validation annotations.

Example:

```java
@NotBlank
private String name;

@NotNull
@Positive
private BigDecimal price;
```

Validate:

- Required fields.
- Email format.
- Positive price.
- Positive quantity.
- Valid appointment date/time.
- SKU uniqueness.

---

# Exception Handling

Use global exception handler.

Recommended classes:

```text
GlobalExceptionHandler
ResourceNotFoundException
BadRequestException
UnauthorizedException
ForbiddenException
ValidationErrorResponse
```

Do not use raw `try-catch` everywhere.

---

# Transaction Rules

Use `@Transactional` in service layer when updating data.

Example:

```java
@Transactional
public void markDamaged(UUID variantId, int quantity) {
    // update stock
    // create stock movement
    // create audit log
}
```

Avoid placing `@Transactional` on controllers.

---

# Security Rules

- Never store plain text passwords.
- Use BCrypt.
- Use JWT for stateless auth.
- Keep refresh tokens secure.
- Do not expose password hash in API responses.
- Do not trust role sent from frontend.
- Use Spring Security context to identify logged-in user.

---

# Database Rules

- Use migrations if possible: Flyway or Liquibase.
- Do not manually change production-like database without migration.
- Add indexes for frequently searched fields:
  - email
  - sku
  - category_id
  - customer_id
  - appointment_date

---

# Git Rules

Use feature branches:

```text
feature/auth
feature/product-module
feature/inventory-module
feature/appointment-module
feature/mobile-qr
feature/ai-image-search
```

Commit messages:

```text
feat: add product variant entity
fix: correct damaged stock calculation
refactor: move QR logic into qr module
docs: update API contract
```

---

# Frontend - Next.js Standards

## Structure

Suggested:

```text
src/
 ├── app/
 ├── components/
 ├── features/
 │    ├── auth/
 │    ├── products/
 │    ├── favorites/
 │    ├── appointments/
 │    └── admin/
 ├── lib/
 ├── hooks/
 └── types/
```

## Rules

- Keep API calls in one place.
- Use TypeScript types for API responses.
- Do not hardcode backend URLs everywhere.
- Use environment variables.
- Validate forms before submitting.
- Handle loading, success, and error states.

---

# Mobile - React Native Standards

## Structure

Suggested:

```text
src/
 ├── screens/
 ├── components/
 ├── features/
 ├── services/
 ├── navigation/
 └── types/
```

## Rules

- Reuse backend API contract.
- Store token securely.
- Handle QR scanning permission errors.
- Show clear messages when product is not found.
- Do not duplicate business logic that belongs in backend.

---

# Python AI Service Standards

## Structure

Suggested:

```text
ai-image-service/
 ├── app/
 │    ├── main.py
 │    ├── model_loader.py
 │    ├── predictor.py
 │    └── schemas.py
 ├── models/
 ├── requirements.txt
 └── README.md
```

## Rules

- Provide `/health` endpoint.
- Provide `/predict` endpoint.
- Return category and confidence.
- Handle unsupported images safely.
- Do not directly write to main PostgreSQL database at first.
- Let Spring Boot decide product recommendations.

