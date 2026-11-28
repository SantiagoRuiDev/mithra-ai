---
name: api-design
description: "Design and review HTTP APIs and contracts between systems: resource naming, methods and status codes, pagination, versioning, error envelope, idempotency, server-side authz and tenancy, backward compatibility. Use when defining or modifying endpoints/contracts, or reviewing changes against them."
---

# API Design

**Core principle:** a contract is what the client may assume even if you did not write it down. An undocumented convention is a future breaking change. The project's conventions always win: **extend what exists first, branch only when you must.**

**Source of truth:** the endpoints that already exist in the project + their docs/specs. If nothing exists, define the convention once and document it in the contract.

## 1. Before designing: inspect what exists

Detect and replicate: URL style, casing (snake/camel), date format, response envelope, pagination, auth, errors. Whatever you cannot replicate gets decided once and **documented**, not improvised per endpoint.

## 2. Conventions

### Resources
- Plural nouns, ownership hierarchy: `/orgs/{orgId}/projects/{projectId}`.
- Methods carry meaning: GET safe, PUT/DELETE idempotent, POST neither. `PATCH` for partial updates.
- Status codes are part of the contract: 200/201/204 success; 400 validation, 401 unauthenticated, 403 unauthorized, 404 not found, 409 conflict, 422 semantic validation; 5xx never for client errors.

### Pagination
- Cursor-based by default (`?cursor=&limit=`); offset only for small bounded sets. Always return the next cursor (or `null`).

### Errors
- One envelope for all endpoints: `{ "error": { "code", "message", "details?" } }`. `message` is human-readable; `code` is stable and machine-readable; `details` carries field-level validation.

### Compatibility
- Additive changes are safe. Renaming, removing, changing types or semantics = breaking → version (path/header) or deprecate first.
- Idempotency keys for POST endpoints that create money or side effects (payments, webhooks).

### Authorization & tenancy
- Every server-side path re-checks authorization; the UI hiding an option is not a control.
- Tenancy filters (org/project/user) come from the authenticated session, never from client input alone.

## 3. Deliverable

The contract travels with the ODD delta (`spec-delta`): exact routes, payloads, status codes, and error cases. During review, check changes against the documented contract — drift without a documented decision is a defect.
