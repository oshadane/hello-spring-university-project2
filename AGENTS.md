# AGENTS.md - Hello Spring Project Instructions

## Project Name

Hello Spring - AI Integrated Smart Fashion E-Commerce Platform

## Current Architecture

This project uses a hybrid architecture:

* Next.js frontend web app
* Spring Boot backend
* PostgreSQL database
* React Native Expo mobile app
* Separate Python AI image classifier service
* AI chatbot integrated through the Spring Boot backend

The Spring Boot backend must be developed as a modular monolith.

Do not convert the backend into full microservices.

## Current Backend Base Package

```text
com.hellospring
```

## Backend Modules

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

Use module-first package structure.

Correct:

```text
com.hellospring.user.entity
com.hellospring.user.service
com.hellospring.user.repository
com.hellospring.user.dto
com.hellospring.user.mapper
```

Incorrect:

```text
com.hellospring.entity
com.hellospring.service
com.hellospring.repository
```

## General Agent Rules

Work one module at a time.

Do not modify unrelated modules.

Do not generate the whole project in one task.

Before editing code:

1. Inspect the current file structure.
2. Identify the relevant module.
3. Make the smallest safe change.
4. Preserve existing working behavior.
5. Do not rewrite working code unnecessarily.

## Documentation Source of Truth

Before implementing any module, check the relevant files in `docs/`:

```text
docs/01-project-overview.md
docs/02-architecture.md
docs/03-modules-and-boundaries.md
docs/04-role-permissions.md
docs/05-database-schema.md
docs/06-api-contract.md
docs/07-coding-standards.md
docs/08-codex-agent-rules.md
docs/09-sprint-tasks.md
docs/10-agent-prompts.md
```

If the database schema file has a slightly different name such as:

```text
05-database-schema-updated(1).md
```

use that as the current database schema source.

## Current Completed Work

### Foundation

Completed:

* Root project setup
* Git repository setup
* Spring Boot project created
* PostgreSQL connection configured
* Flyway configured
* Backend modular structure created
* Next.js project created
* Frontend structure scaffolded
* Documentation pack created
* Architecture finalized as modular monolith

### User Module

The User Module foundation has been implemented.

Expected package:

```text
src/main/java/com/hellospring/user
```

Expected structure:

```text
user
├── entity
│   ├── User.java
│   └── Role.java
├── repository
│   └── UserRepository.java
├── service
│   └── UserService.java
├── dto
│   ├── CreateUserRequest.java
│   └── UserResponse.java
└── mapper
    └── UserMapper.java
```

Expected User entity fields:

```text
id
fullName
email
passwordHash
phone
role
emailVerifiedAt
lastLoginAt
isActive
createdBy
updatedBy
createdAt
updatedAt
```

Important:

* User ID type must be UUID.
* Do not use Long for User ID.
* Do not use BIGSERIAL for users table.
* Database uses PostgreSQL UUID with `gen_random_uuid()`.
* `GUEST` is not stored as a database role.
* Allowed database roles are `OWNER`, `STOCK_MANAGER`, and `CUSTOMER`.

Expected Role enum:

```text
OWNER
STOCK_MANAGER
CUSTOMER
```

Expected repository:

```text
UserRepository extends JpaRepository<User, UUID>
```

Expected repository methods:

```text
findByEmail
existsByEmail
findByIdAndIsActiveTrue
findByEmailAndIsActiveTrue
existsByEmailAndIsActiveTrue
```

Expected service methods:

```text
createUser
getUserById
getActiveUserById
getUserByEmail
getActiveUserByEmail
existsByEmail
```

User Module rules:

* Normalize email before saving or searching.
* Email normalization means trim and lowercase.
* Do not expose `passwordHash` in response DTOs.
* User Module receives `passwordHash`, not raw password.
* Password hashing belongs to the Auth Module.
* Do not create authentication logic inside the User Module.

Expected Flyway migration:

```text
V2__create_users_table.sql
```

or the next correct Flyway version if V2 already exists.

The users table should follow the database schema:

```text
id UUID PRIMARY KEY DEFAULT gen_random_uuid()
full_name VARCHAR(150) NOT NULL
email VARCHAR(150) NOT NULL UNIQUE
password_hash VARCHAR(255) NOT NULL
phone VARCHAR(30)
role VARCHAR(30) NOT NULL
email_verified_at TIMESTAMP
last_login_at TIMESTAMP
is_active BOOLEAN NOT NULL DEFAULT TRUE
created_by UUID REFERENCES users(id)
updated_by UUID REFERENCES users(id)
created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
```

### Auth Module

The Auth Module foundation has been implemented.

Expected package:

```text
src/main/java/com/hellospring/auth
```

Implemented:

* Customer registration
* Login using Spring Security and BCrypt
* JWT access token generation and validation
* Secure refresh token generation, hashing, storage, and rotation
* Current authenticated user lookup
* Stateless Spring Security configuration
* Bearer-token authentication filter
* Auth request and response DTO validation

Implemented endpoints:

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh-token
GET /api/me
```

Important Auth behavior:

* Public registration always creates a `CUSTOMER`.
* Email addresses are normalized using trim and lowercase.
* Raw passwords are hashed using BCrypt before persistence.
* Raw refresh tokens are returned to the client but never stored.
* Refresh tokens are stored as SHA-256 hashes and rotated when refreshed.
* Access tokens include the user ID and role claims.
* `GET /api/me` requires a valid Bearer access token.
* Password hashes are never exposed in API responses.

Auth configuration uses environment-backed properties:

```text
app.jwt.secret
app.jwt.access-token-expiration-ms
app.jwt.refresh-token-expiration-ms
```

Auth Flyway migration:

```text
V3__create_refresh_tokens_table.sql
```

Verification completed:

* Maven tests pass.
* Spring Boot starts successfully.
* Flyway migration V3 applies successfully.
* Registration, login, refresh-token rotation, and current-user endpoints were verified.
* Unauthenticated access to `GET /api/me` returns HTTP 401.

### Product Module

The Product Module foundation has been implemented.

Expected package:

```text
src/main/java/com/hellospring/product
```

Implemented domain objects:

```text
Category
Product
ProductVariant
ProductImage
ProductStatus
```

Implemented Product status values:

```text
DRAFT
ACTIVE
OUT_OF_STOCK
DEACTIVATED
```

Implemented public endpoints:

```text
GET /api/products
GET /api/products/{productId}
GET /api/products/sku/{sku}
GET /api/categories
```

Implemented OWNER and STOCK_MANAGER endpoints:

```text
POST /api/admin/products
PUT /api/admin/products/{productId}
DELETE /api/admin/products/{productId}
POST /api/admin/categories
```

Important Product behavior:

* Product IDs, category IDs, variant IDs, and image IDs use UUID.
* A Product is the main catalogue record.
* A ProductVariant is a SKU, size, and color-level version of a Product.
* Product does not directly store one stock quantity.
* Initial available quantity may be supplied during Product creation.
* Damaged quantity and reserved quantity default to zero.
* No StockMovement or Inventory workflow was implemented.
* Product creation validates duplicate SKUs.
* Public listing supports pagination, optional category filtering, and simple name keyword search.
* Public Product lookup returns only products with `status = ACTIVE` and `is_active = true`.
* Product deactivation is a soft delete and also deactivates variants.
* Product entities are never returned directly from controllers.
* Product responses do not expose `createdBy` or `updatedBy`.
* Product, Variant, Category, and Image timestamps are populated before create/update responses are mapped.

Product Flyway migration:

```text
V4__create_product_tables.sql
```

Tables created:

```text
categories
products
product_variants
product_images
```

Security integration:

* Public GET access is allowed for `/api/products/**` and `/api/categories`.
* All `/api/admin/**` routes require `OWNER` or `STOCK_MANAGER`.
* Missing or invalid authentication returns HTTP 401 with the common JSON error shape.
* Authenticated users without an allowed admin role return HTTP 403 with `Access denied`.
* Missing routes return HTTP 404 instead of being converted to HTTP 500.
* Public registration still always creates a `CUSTOMER`, even if the request body includes a role property.
* After manually changing a user's role in the database for local testing, log in again to receive a new access token with the updated role.

Verification completed:

* Maven tests pass with 8 tests.
* Spring Boot starts successfully.
* Flyway migration V4 applies and validates successfully.
* Public Product and Category endpoints were verified.
* OWNER Product create, update, and deactivate operations were verified.
* CUSTOMER access to admin Product routes returns HTTP 403.
* Unauthenticated access to admin Product routes returns HTTP 401.
* Existing registration, login, refresh-token, and current-user behavior remains functional.

Detailed implementation explanation:

```text
explanation/4.product-module-sprint.md
```

## Current Roadmap

Current stage:

```text
Foundation ✅
Common Module ✅
User Module ✅
Auth Module ✅
```

Next stage:

```text
Product Module
```

Later:

```text
Inventory Module
QR Module
Favorites Module
Appointment Module
Chatbot Module
Image Search Module
Mobile App
Dashboard
```

## What Not To Implement Yet

Do not implement these unless explicitly requested:

* Inventory Module
* Favorite Module
* Appointment Module
* QR Module
* Chatbot Module
* Image Search Module
* Dashboard Module
* Mobile app features

For the next task, only Product Module should be implemented unless explicitly requested otherwise.

## Auth Module Boundary

Auth Module owns:

* Registration
* Login
* JWT generation
* Refresh token logic
* Password hashing
* Password reset request
* Current user lookup

User Module owns:

* User entity
* Role enum
* User persistence
* User profile basics
* Account activation/deactivation support

Auth Module may call UserService, but User Module should not generate JWT or hash raw passwords.

## Database Rules

Use PostgreSQL.

Use Flyway migrations.

Do not manually edit an already-applied migration.

If a migration has already been applied, create a new migration with the next version number.

Use UUID consistently for public-facing entities.

Do not create database tables without checking the schema document.

## Security Rules

Never store plain text passwords.

Never expose password hashes in API responses.

Never trust role values sent from the frontend for protected business decisions.

Later, authenticated user identity must come from Spring Security context.

Stock Manager must not access customer personal data.

## API Rules

Use `/api` as the base path.

Use consistent response structure:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Do not return entity classes directly from controllers.

Use DTOs for request and response objects.

## Coding Rules

Use clear, maintainable code.

Avoid clever or over-engineered code.

Use service layer for business rules.

Use repository layer only for database access.

Use mapper classes for entity-to-DTO conversion.

Use DTO validation annotations.

Use transactions in service layer, not controller layer.

## Git Workflow

Main branch is protected.

Use feature branches.

Branch naming examples:

```text
feature/user-module
feature/auth-module
feature/product-module
feature/inventory-module
docs/update-agents-context
```

Use pull requests into `main`.

Commit message examples:

```text
feat: implement user module foundation
feat: implement auth module foundation
fix: correct user email normalization
docs: update agent project context
refactor: improve user mapper
```

## Agent Output Expectations

After completing a task, report:

1. Files created.
2. Files modified.
3. Database migrations added.
4. Any assumptions made.
5. Commands run.
6. Whether the project builds successfully.
7. Any errors or warnings found.

Do not claim success unless the build or verification command was actually run.

## Verification Commands

For backend work, run one of these depending on the project setup:

```bash
mvn spring-boot:run
```

or:

```bash
./mvnw spring-boot:run
```

Also use:

```bash
mvn test
```

or:

```bash
./mvnw test
```

If tests do not exist yet, still make sure the application compiles and starts.
