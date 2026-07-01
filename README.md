# Leave Management System

An enterprise-grade Leave Management System built as a pnpm/Turborepo
monorepo, following Clean Architecture, SOLID principles, and the
Repository pattern throughout.

## Current status

This is an actively evolving build. **Backend (`apps/api`) is functionally
complete for the modules listed below.** Frontend, Docker image for the
web app, full CI secrets, and a few admin-facing modules are tracked in
[`TASKS.md`](./TASKS.md) as the next phase. See
[`CHANGELOG.md`](./CHANGELOG.md) for what shipped and when.

## Tech stack

- **Backend:** Node.js 22, TypeScript, Express, MongoDB/Mongoose, JWT +
  rotating refresh tokens, RBAC, Zod, Winston, Swagger/OpenAPI, Jest +
  Supertest
- **Frontend (planned):** Next.js 15, React 19, TailwindCSS, shadcn/ui,
  TanStack Query, React Hook Form
- **Infra:** Docker, Docker Compose, GitHub Actions, Nginx
- **Monorepo:** pnpm workspaces + Turborepo

## Repository layout

```
apps/
  api/      Express + TypeScript REST API (Clean Architecture, DDD-ish modules)
  web/      Next.js frontend (not yet scaffolded — see TASKS.md)
packages/
  types/    Shared TypeScript entity/enum contracts (API <-> web)
  config/   Centralized, Zod-validated environment config + constants
  shared/   Cross-cutting utilities: errors, logger, response helpers
  ui/       Shared design-system components (not yet scaffolded)
docs/       Architecture notes, API docs, deployment guide
docker/     Nginx reverse-proxy config
.github/    CI workflow
```

## Getting started

> **Note on this delivery:** this codebase was generated in a sandboxed
> environment without internet/package-registry access, so dependencies
> could not be installed or executed here. Every file was hand-written
> and cross-checked for import/export consistency, but you should run
> the steps below yourself before treating it as verified-working.

```bash
# 1. Install dependencies
pnpm install

# 2. Configure environment
cp apps/api/.env.example apps/api/.env
# Edit JWT_ACCESS_SECRET / JWT_REFRESH_SECRET to long random values,
# and MONGO_URI to point at a running MongoDB instance.

# 3. Start MongoDB (Docker, fastest option)
docker compose up -d mongodb

# 4. Seed roles, permissions, leave types, and a Super Admin account
pnpm --filter @lms/api seed

# 5. Run the API in dev mode
pnpm --filter @lms/api dev
# API: http://localhost:4000
# Swagger UI: http://localhost:4000/api-docs

# 6. Run tests
pnpm --filter @lms/api test
```

The seed script prints the generated Super Admin email/password to the
console (or honors `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` env vars).
**Change that password immediately in any real deployment.**

## What's implemented

- **Auth:** register, login, refresh-token rotation, logout, forgot/reset
  password, email verification, JWT access tokens carrying resolved
  permissions, RBAC middleware (`requirePermission` / `requireRole`)
- **Users, Departments, Designations:** full CRUD with soft delete,
  pagination, filtering, search
- **Roles & Permissions:** models, repositories, and seed-time
  provisioning of the four system roles; a runtime admin API for
  creating custom roles or reassigning permissions is not yet exposed
  (see `TASKS.md` Phase 6)
- **Leave Types & Leave Policies:** configurable accrual rules, applicability
  by role/department, notice-period enforcement
- **Leave Balances:** allocation, accrual-ready model, atomic deduct/restore/adjust
- **Leave Requests:** submission with working-day calculation (excludes
  weekends + configured holidays), overlap detection, manager approval
  workflow (extensible to multi-step), rejection, cancellation with
  balance restoration
- **Holidays, Notifications (in-app + email), Audit Logs**
- **Security:** Helmet, CORS, rate limiting (global + auth-specific),
  bcrypt password hashing, httpOnly refresh-token cookies, Zod input
  validation everywhere
- **Tests:** Jest + Supertest + mongodb-memory-server integration suites
  for the Auth flow and the full Leave Request approval workflow

See [`docs/architecture/ARCHITECTURE.md`](./docs/architecture/ARCHITECTURE.md)
for the layering rationale and a few documented design tradeoffs.

## License

Proprietary / unlicensed placeholder — set this before any external use.
