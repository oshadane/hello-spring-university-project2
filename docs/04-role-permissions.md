# 04 - Role Permissions

## Roles

The system uses these roles:

```text
OWNER
STOCK_MANAGER
CUSTOMER
GUEST
```

`GUEST` is not stored as a database role. It means an unauthenticated user.

## Access Matrix

| Feature | Guest | Customer | Stock Manager | Owner |
|---|---:|---:|---:|---:|
| View public product catalogue | Yes | Yes | Yes | Yes |
| View product details | Yes | Yes | Yes | Yes |
| Register | Yes | No | No | No |
| Login | Yes | Yes | Yes | Yes |
| Use chatbot | Optional/Limited | Yes | Yes | Yes |
| Use image search | Optional/Limited | Yes | Yes | Yes |
| Add favourites | No | Yes | No | Yes |
| Remove favourites | No | Yes | No | Yes |
| Book appointment | No | Yes | No | Yes |
| View own appointments | No | Yes | No | Yes |
| Cancel own appointment | No | Yes | No | Yes |
| Scan QR and save item | No | Yes | No | Yes |
| View shop open/closed status | Yes | Yes | Yes | Yes |
| Add product | No | No | Yes | Yes |
| Edit product | No | No | Yes | Yes |
| Deactivate product | No | No | Yes | Yes |
| Update stock | No | No | Yes | Yes |
| Mark damaged stock | No | No | Yes | Yes |
| Generate QR codes | No | No | Yes | Yes |
| Download QR codes | No | No | Yes | Yes |
| Manage stock manager accounts | No | No | No | Yes |
| Deactivate customer accounts | No | No | No | Yes |
| Configure shop status/settings | No | No | No | Yes |
| View full analytics | No | No | Limited/No | Yes |
| View customer personal data | No | Own only | No | Yes |

## Spring Security Rules

Suggested endpoint permission style:

```text
Public:
GET /api/products/**
GET /api/shop/status
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh-token

Customer:
GET /api/me
PATCH /api/me
POST /api/favorites/**
GET /api/favorites/**
DELETE /api/favorites/**
POST /api/appointments
GET /api/appointments/my
POST /api/mobile/scan/save

Stock Manager or Owner:
POST /api/admin/products
PUT /api/admin/products/**
DELETE /api/admin/products/**
POST /api/inventory/**
PUT /api/inventory/**
POST /api/qr/**

Owner only:
POST /api/admin/staff
PUT /api/admin/staff/**
DELETE /api/admin/staff/**
PUT /api/admin/shop/status
GET /api/admin/audit/**
GET /api/admin/dashboard/**
```

## Controller Annotation Examples

Owner only:

```java
@PreAuthorize("hasRole('OWNER')")
```

Stock Manager or Owner:

```java
@PreAuthorize("hasAnyRole('OWNER', 'STOCK_MANAGER')")
```

Customer only:

```java
@PreAuthorize("hasRole('CUSTOMER')")
```

Logged-in user:

```java
@PreAuthorize("isAuthenticated()")
```

## Data Privacy Rules

Stock Manager must not access customer personal data.

Forbidden for Stock Manager:

- Customer email list.
- Customer phone numbers.
- Customer appointment personal details beyond operational need.
- Customer favourites.
- User account management.

Allowed for Stock Manager:

- Product data.
- Stock data.
- QR code data.
- Damaged item status.
- Inventory movement history.

## Important Implementation Notes

- Never trust role values sent from frontend.
- Always read authenticated user from Spring Security context.
- Validate ownership for customer resources.

Example:

A customer can access:

```text
GET /api/appointments/my
```

But should not access:

```text
GET /api/appointments/customer/{otherCustomerId}
```

unless the user is Owner.
