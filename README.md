# Multi-Tenant Notes Application

## 1. Project Overview

This is a **multi-tenant SaaS Notes application** designed for two tenants: **Acme** and **Globex**. It supports **role-based authentication**, **tenant isolation**, and **subscription-based feature gating**.

**Key features:**

- Multi-tenant support (strict isolation)
- JWT-based authentication
- Role-based access control (Admin / Member)
- CRUD operations for notes
- Subscription plans: Free (max 3 notes) / Pro (unlimited)
- Tenant upgrade endpoint for Admins

---

## 2. Multi-Tenancy Approach

**Approach used:** Shared Schema with Tenant ID

- All tenants share the same `Note` and `User` collections.
- Each document contains a `tenant` field referencing the `Tenant` model.
- Tenant isolation is enforced at the application level by filtering queries with `tenant: req.user.tenant`.
- This ensures users **cannot access data from other tenants**.

**Tenant Model Example:**

```js
{
  name: String,      // Tenant name (Acme / Globex)
  slug: String,      // Unique identifier (acme / globex)
  plan: String       // "FREE" or "PRO"
}

## 3. Authentication & Authorization

- **JWT-based login:** `POST /auth/login`

- **User roles:**
  - **Admin:** Can invite users, upgrade subscriptions, update/delete any note
  - **Member:** Can create, view, edit, and delete their own notes

- **Auth Middleware:**
  - Validates JWT
  - Attaches `req.user` containing user ID, role, and tenant ID
  - Checks roles using `requireRole()` middleware for restricted actions

## 4. Subscription Plans

| Plan | Max Notes | Upgrade Endpoint |
|------|-----------|----------------|
| FREE | 3 notes   | POST `/tenants/:slug/upgrade` (Admin only) |
| PRO  | Unlimited | - |

**Behavior:**

- Free tenants cannot create more than 3 notes.
- Admins can upgrade tenants to Pro via endpoint; limit is lifted immediately.

---

## 5. API Endpoints

### Authentication
- `POST /auth/login`  
  **Request:** `{ email, password }`  
  **Response:** `{ token, role, tenant }`  

### Notes API
- `POST /notes` → Create a note
- `GET /notes` → List all notes for the current tenant
- `GET /notes/:id` → Retrieve a note
- `PUT /notes/:id` → Update a note (Admin or creator only)
- `DELETE /notes/:id` → Delete a note (Admin or creator only)

### Tenant Management
- `POST /tenants/:slug/upgrade` → Upgrade tenant to Pro plan (Admin only)
