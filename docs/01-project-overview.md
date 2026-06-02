# 01 - Project Overview

## Project Name

**Hello Spring - AI Integrated Smart Fashion E-Commerce Platform**

## Main Goal

Build a smart fashion e-commerce platform that connects online shopping with physical store activities.

The system should allow customers to browse products, save favourites, book store appointments, scan QR codes in-store, and receive AI-assisted product support.

## Platforms

The system contains three major client-side applications/services:

1. **Web application**
   - Built with Next.js.
   - Used by guests, customers, stock managers, and owner/admin.

2. **Mobile application**
   - Built with React Native Expo.
   - Used mainly by customers for in-store QR scanning and checking shop status.

3. **Backend API**
   - Built with Spring Boot.
   - Used by both the web app and mobile app.

There is also one AI-related supporting service:

4. **Python AI image classifier service**
   - Used for clothing image classification.
   - Called by the Spring Boot backend.

## Main User Roles

### Guest

A public visitor who has not logged in.

Can:

- Browse public product catalogue.
- View public information.
- Register or log in.
- Use limited chatbot if allowed.

Cannot:

- Add favourites.
- Book appointments.
- Access admin features.
- Save scanned QR products.

### Customer

A registered user.

Can:

- Browse product catalogue.
- Add and remove favourite products.
- Book in-store appointments.
- Use chatbot.
- Use AI image search.
- Use mobile app QR scanning.
- Save scanned items to account.
- View personal dashboard.

Cannot:

- Manage inventory.
- Access staff/admin panel.
- View other customers' data.

### Stock Manager

An employee role.

Can:

- Add products.
- Edit products.
- Update stock quantities.
- Mark damaged stock.
- Generate/download QR codes.
- View inventory-related data.

Cannot:

- Manage staff accounts.
- Configure system settings.
- Access customer personal data.
- Access full owner analytics unless explicitly allowed.

### Owner

The highest administrative role.

Can:

- Manage all users and staff accounts.
- Manage all products and stock.
- View analytics.
- Configure shop status and mobile app settings.
- Monitor appointments and notification activity.
- Access audit logs.

## Core Features

- Authentication and JWT authorization.
- Product catalogue.
- Product variants by size/color/SKU.
- Inventory management.
- Damaged stock tracking.
- QR code generation.
- Customer favourites.
- Appointment booking.
- Email notifications.
- Shop open/closed status.
- AI chatbot.
- AI image classifier.
- Similar product recommendation.
- Dashboard analytics.
- Audit logging.

## Development Style

The backend should be implemented as a **modular monolith**.

This means:

- One Spring Boot application.
- One main PostgreSQL database.
- Clear internal modules.
- Each module owns its logic.
- Modules communicate through service methods, not internal HTTP calls.
- Python AI image classifier is separate because it has a different runtime.

