# 08 - Codex Agent Rules

This file gives strict rules for Codex or any AI coding agent.

## Primary Instruction

You are assisting with the **Hello Spring Smart Fashion E-Commerce Platform**.

Follow the architecture documents exactly.

Do not create a different architecture unless explicitly asked.

## Project Architecture

Use:

```text
Spring Boot modular monolith
Next.js frontend
React Native Expo mobile app
PostgreSQL database
Separate Python AI image classifier service
```

Do not convert the backend into full microservices unless explicitly instructed.

## Main Rule

Work module by module.

Do not modify unrelated modules.

If the task is about product module, do not change appointment, chatbot, or inventory unless required by the documented interface.

## Forbidden Behaviors

Do not:

- Generate the entire project in one step.
- Create random package structures.
- Put all controllers in one generic controller package.
- Put all services in one generic service package.
- Expose entity classes directly from controllers.
- Store passwords in plain text.
- Put business logic inside controllers.
- Let frontend call Groq/DeepSeek directly.
- Let Python AI service directly own product recommendation logic.
- Store full product details inside QR code.
- Give Stock Manager access to customer personal data.
- Create database tables without checking `05-database-schema.md`.
- Create endpoints without checking `06-api-contract.md`.
- Change role permissions without checking `04-role-permissions.md`.

## Required Backend Package Style

Use module-first packages.

Example:

```text
com.hellospring.product.controller
com.hellospring.product.service
com.hellospring.product.repository
com.hellospring.product.entity
com.hellospring.product.dto
```

Do not use only:

```text
com.hellospring.controller
com.hellospring.service
com.hellospring.repository
```

## Backend Coding Rules

For each backend module:

- Create request DTOs.
- Create response DTOs.
- Validate request DTOs.
- Use service layer for business logic.
- Use repository layer for database access.
- Use mapper class/method for entity-to-DTO conversion.
- Use global exception handling.
- Use transaction boundaries in service layer.
- Add meaningful comments only where needed.

## Security Rules

Use:

- Spring Security.
- JWT.
- BCrypt.
- Role-based authorization.
- Method-level security where useful.

Never:

- Return password hash.
- Trust role from request body.
- Allow customer to access another customer's data.
- Allow stock manager to access customer personal data.

## API Rules

All APIs should use `/api` base path.

Use consistent response structure:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Use proper HTTP status codes:

```text
200 OK
201 Created
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
500 Internal Server Error
```

## Database Rules

Use PostgreSQL.

Use UUID IDs unless project owner decides otherwise.

Use migrations if Flyway/Liquibase is configured.

Important domain rule:

```text
Product != ProductVariant != StockMovement
```

A product is the main catalogue item.

A product variant is a specific SKU/size/color.

A stock movement is a change in quantity.

## QR Rules

QR code should contain only:

- SKU, or
- Product URL containing SKU

Do not encode price, stock, or full product details into QR code.

Reason:

Price and stock can change later.

## AI Chatbot Rules

The chatbot must answer using retrieved catalogue context.

The backend should:

1. Receive user message.
2. Retrieve relevant product data.
3. Build controlled prompt.
4. Call Groq/DeepSeek.
5. Return safe response.

The frontend must not call the AI provider directly.

The chatbot should not guess product availability, sizes, or prices.

## AI Image Search Rules

The Python AI service predicts only category/confidence.

Spring Boot handles:

- Image upload endpoint.
- Calling Python service.
- Querying product catalogue.
- Returning recommendations.

## Recommended Agent Task Format

Use prompts like:

```text
Implement the product module only.

Follow:
- 02-architecture.md
- 03-modules-and-boundaries.md
- 05-database-schema.md
- 06-api-contract.md
- 07-coding-standards.md

Create:
- Product entity
- ProductVariant entity
- Category entity
- ProductRepository
- ProductVariantRepository
- ProductService
- ProductController
- DTOs
- Mapper
- Basic validation
- Unit-testable service methods

Do not modify auth, appointment, favorite, chatbot, or image_search modules.
```

## Before Editing Existing Code

The agent must:

1. Inspect current file structure.
2. Identify relevant module.
3. Make the smallest safe change.
4. Avoid broad rewrites.
5. Preserve existing working behavior.

## Output Expectations

For every task, the agent should explain:

- Files created.
- Files modified.
- Why changes were made.
- How to test the change.
- Any assumptions.

