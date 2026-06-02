# 02 - Architecture

## Recommended Architecture

Use a **hybrid architecture**:

1. **Spring Boot modular monolith** for the main backend.
2. **Separate Python microservice** for AI image classification.
3. **Next.js frontend** for web.
4. **React Native Expo app** for mobile.

## High-Level Diagram

```text
Next.js Web App
      |
      | REST API
      v
Spring Boot Backend  <----> PostgreSQL
      |
      | HTTP/multipart request
      v
Python AI Image Classifier Service


React Native Mobile App
      |
      | Same REST API
      v
Spring Boot Backend
```

## Why Modular Monolith?

A full microservice architecture is not recommended at the beginning because it creates too much complexity for a university group project.

Full microservices would require:

- Multiple deployable Spring Boot apps.
- Separate databases or schemas.
- API gateway.
- Service discovery.
- Inter-service authentication.
- Distributed logging.
- More complex Docker setup.
- Harder debugging.

A modular monolith gives many benefits with less risk:

- Easier development.
- Easier debugging.
- Easier deployment.
- Better for a small team.
- Still clean and scalable.
- Easier to explain in viva.

## Backend Structure

Recommended package structure:

```text
com.hellospring
 ├── auth
 ├── user
 ├── product
 ├── inventory
 ├── favorite
 ├── appointment
 ├── qr
 ├── notification
 ├── chatbot
 ├── image_search
 ├── dashboard
 └── common
```

Each module can contain:

```text
controller/
service/
repository/
entity/
dto/
mapper/
exception/
```

Example:

```text
product/
 ├── controller/
 ├── service/
 ├── repository/
 ├── entity/
 ├── dto/
 └── mapper/
```

## Deployment Units

### One deployable Spring Boot backend

Contains:

- Auth
- Users
- Products
- Inventory
- Favourites
- Appointment
- QR
- Notification
- Chatbot integration
- Dashboard

### One deployable Python AI service

Contains:

- Model loading
- Image preprocessing
- Clothing category prediction
- Basic health check endpoint

### One deployable Next.js web frontend

Contains:

- Public catalogue pages
- Customer dashboard
- Admin dashboard
- Stock manager dashboard
- Chatbot UI
- Image upload UI

### One React Native mobile app

Contains:

- Login
- Shop status
- QR scanner
- Scanned item save feature
- Product availability view

## Communication Rules

### Frontend to Backend

Allowed:

```text
Next.js -> Spring Boot REST API
React Native -> Spring Boot REST API
```

### Backend to Python AI Service

Allowed:

```text
Spring Boot -> Python AI service
```

### Internal Backend Modules

Use Java service method calls.

Allowed:

```java
inventoryService.getAvailability(variantId);
favoriteService.getCustomerFavorites(customerId);
```

Avoid internal HTTP calls like:

```text
Spring Boot product module -> http://localhost:8080/api/inventory
```

That is unnecessary inside a modular monolith.

## Database

Use one PostgreSQL database for the main system.

Suggested approach:

- Use separate tables per module.
- Use foreign keys carefully.
- Use audit fields in important tables.
- Do not allow random modules to directly change unrelated tables.

## AI Chatbot

The chatbot is not a separate backend service at the beginning.

Flow:

```text
User question
   ↓
Next.js chatbot UI
   ↓
Spring Boot chatbot endpoint
   ↓
Retrieve relevant product data from PostgreSQL
   ↓
Build controlled prompt
   ↓
Call Groq/DeepSeek API
   ↓
Return response to frontend
```

Important:

- Do not expose AI API keys to frontend.
- Do not allow chatbot to invent stock data.
- Always inject live catalogue context.

## AI Image Search

Flow:

```text
User uploads image
   ↓
Next.js sends image to Spring Boot
   ↓
Spring Boot sends image to Python AI service
   ↓
Python service returns predicted category
   ↓
Spring Boot searches matching products
   ↓
Next.js displays recommendations
```

## QR Code Design

Do not store full product details inside QR code.

Recommended QR content:

```text
https://hello-spring.local/product/sku/HS-DRS-0001
```

or:

```json
{
  "sku": "HS-DRS-0001"
}
```

Reason:

- Product name, price, and stock can change.
- QR should point to the current database record.
- This avoids outdated QR tags.

