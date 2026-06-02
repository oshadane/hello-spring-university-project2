# 09 - Sprint Tasks

This document gives a practical sprint plan for the Hello Spring project.

## Development Rule

Build the project in vertical slices.

A vertical slice means each feature includes:

- Database table/entity.
- Backend service.
- Backend API.
- Frontend UI.
- Basic testing.

Avoid building only backend for everything first and UI later.

---

# Sprint 0 - Project Setup

## Goals

Prepare the development foundation.

## Tasks

### Repository Setup

- Create GitHub repository.
- Create project folders:

```text
hello-spring-platform/
 ├── backend-springboot/
 ├── frontend-nextjs/
 ├── mobile-react-native/
 ├── ai-image-service-python/
 └── docs/
```

### Backend Setup

- Create Spring Boot project.
- Add dependencies:
  - Spring Web
  - Spring Data JPA
  - PostgreSQL Driver
  - Spring Security
  - Validation
  - Lombok
  - Java Mail Sender
  - Flyway or Liquibase
  - ZXing

### Frontend Setup

- Create Next.js app.
- Configure Tailwind CSS.
- Configure API client.
- Add environment variables.

### Mobile Setup

- Create React Native Expo app.
- Configure navigation.
- Configure API service.

### Database Setup

- Create PostgreSQL database.
- Configure backend connection.
- Add first migration.

---

# Sprint 1 - Authentication and Roles

## Goals

Users can register, log in, and access protected routes.

## Backend Tasks

- User entity.
- Role enum.
- Register customer API.
- Login API.
- JWT generation.
- Refresh token logic.
- Password hashing with BCrypt.
- Current user API.
- Role-based security setup.
- Owner seed account.

## Frontend Tasks

- Login page.
- Register page.
- Auth state handling.
- Protected route wrapper.
- Basic customer dashboard shell.
- Admin dashboard shell.

## Done Criteria

- Customer can register.
- User can log in.
- JWT is returned.
- Role is identified.
- Protected endpoint works.

---

# Sprint 2 - Product Catalogue and Product Variants

## Goals

Public users can browse products. Staff can manage products.

## Backend Tasks

- Category entity.
- Product entity.
- ProductVariant entity.
- ProductImage entity.
- Public product listing API.
- Product detail API.
- Product by SKU API.
- Admin create product API.
- Admin update product API.
- Admin deactivate product API.

## Frontend Tasks

- Product listing page.
- Product detail page.
- Admin product management page.
- Product form.
- Product variant form.

## Done Criteria

- Guest can view products.
- Product variants are visible.
- Owner/Stock Manager can create products.
- Product can be found by SKU.

---

# Sprint 3 - Inventory and QR Code

## Goals

Staff can manage stock and generate QR codes.

## Backend Tasks

- StockMovement entity.
- Add stock API.
- Mark damaged API.
- Adjust stock API.
- Stock movement history API.
- QR code generation using ZXing.
- QR download API.
- Audit log for stock and QR actions.

## Frontend Tasks

- Inventory management page.
- Stock movement history UI.
- QR generation button.
- QR download UI.

## Mobile Tasks

- QR scanner screen prototype.
- Scan SKU and call product-by-SKU API.

## Done Criteria

- Stock quantity updates correctly.
- Damaged stock reduces available quantity.
- QR code can be generated.
- QR scan resolves product data.

---

# Sprint 4 - Favourites and Mobile Save Scanned Item

## Goals

Customers can save items from web and mobile.

## Backend Tasks

- Favorite entity.
- Add favorite API.
- Remove favorite API.
- Get my favorites API.
- Save scanned item API.

## Frontend Tasks

- Add to favourites button.
- Favourites dashboard page.
- Remove favourite button.

## Mobile Tasks

- Login screen.
- QR scanner connected to backend.
- Save scanned item to customer account.
- Show scanned product details.

## Done Criteria

- Customer can save product variant.
- Saved item appears on web dashboard.
- Mobile scanned item syncs with website.

---

# Sprint 5 - Appointment Booking and Notifications

## Goals

Customers can book store visits and receive emails.

## Backend Tasks

- Appointment entity.
- Available slots API.
- Book appointment API.
- My appointments API.
- Cancel appointment API.
- Email service.
- Appointment confirmation email.
- Reminder job for one-hour-before email.
- Stock status change check for favourited items.

## Frontend Tasks

- Appointment booking page.
- Appointment list page.
- Cancel appointment button.

## Done Criteria

- Customer can book appointment.
- Confirmation email is sent.
- Reminder job can be tested manually.
- Appointment status updates correctly.

---

# Sprint 6 - Shop Status and Owner Settings

## Goals

Owner can configure shop status shown in mobile app.

## Backend Tasks

- ShopSettings table/entity.
- Get shop status API.
- Update shop status API.
- Owner-only authorization.

## Frontend Tasks

- Owner settings page.
- Shop status toggle.

## Mobile Tasks

- Display real-time shop open/closed status.

## Done Criteria

- Guest/customer can view shop status.
- Owner can update shop status.
- Mobile app displays current status.

---

# Sprint 7 - AI Chatbot

## Goals

Customers can ask product and sizing questions.

## Backend Tasks

- Chat endpoint.
- Product context builder.
- Groq client.
- DeepSeek fallback client if needed.
- Prompt template.
- Safe response handling.

## Frontend Tasks

- Chatbot UI.
- Chat message state.
- Loading state.
- Error handling.

## Done Criteria

- Chatbot answers using catalogue data.
- Chatbot does not expose unrelated information.
- API key is not exposed to frontend.

---

# Sprint 8 - AI Image Search

## Goals

Customers can upload clothing images and receive similar product recommendations.

## Python Service Tasks

- FastAPI or Flask service.
- Health endpoint.
- Predict endpoint.
- Load trained/pretrained model.
- Return category and confidence.

## Backend Tasks

- Image upload API.
- Python service client.
- Product recommendation by predicted category.
- Image search log.

## Frontend Tasks

- Image upload UI.
- Preview uploaded image.
- Display predicted category.
- Display recommended products.

## Done Criteria

- Upload image works.
- Python service predicts category.
- Spring Boot returns matching products.
- UI displays results.

---

# Sprint 9 - Dashboard, Audit, Testing, Polishing

## Goals

Complete admin features and prepare final demo.

## Backend Tasks

- Dashboard summary API.
- Sales/inventory summary.
- Audit log API.
- Integration tests for important modules.
- Fix validation and security gaps.

## Frontend Tasks

- Owner dashboard.
- Stock manager dashboard.
- Error pages.
- Loading states.
- Responsive polishing.

## Mobile Tasks

- Final QR flow polish.
- Error handling.
- Demo testing.

## Done Criteria

- Owner can see dashboard.
- Stock manager has correct limited access.
- Customer flow works end-to-end.
- Demo is stable.

