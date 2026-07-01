# Changelog

All notable changes to this project are documented here. Format loosely
follows [Keep a Changelog](https://keepachangelog.com/).

## [0.1.0] — Initial backend build

### Added
- Monorepo scaffold: pnpm workspaces, Turborepo, shared `tsconfig.base.json`,
  ESLint, Prettier.
- `@lms/types`: shared enums (`RoleName`, `Permission`, `LeaveTypeCode`,
  `LeaveRequestStatus`, `LeaveDurationType`, `Gender`, `AuditAction`,
  `NotificationType`) and entity interfaces for every domain object.
- `@lms/config`: Zod-validated environment loader (fails fast on boot for
  missing/malformed env vars) and centralized constants (token TTLs,
  pagination defaults, password policy, cookie names).
- `@lms/shared`: `AppError` hierarchy (`BadRequestError`, `UnauthorizedError`,
  `ForbiddenError`, `NotFoundError`, `ConflictError`, `ValidationError`,
  `TooManyRequestsError`, `InternalServerError`), Winston logger factory,
  `asyncHandler`, pagination utilities, response helpers.
- **Auth module**: registration with email verification, login, refresh-token
  rotation, logout, forgot/reset password, JWT access tokens with embedded
  permissions, bcrypt password hashing, password complexity policy.
- **RBAC**: `authenticate` and `requirePermission`/`requireRole` middlewares.
- **Users module**: admin-driven CRUD, self-profile endpoint, pagination/
  filter/search, soft delete.
- **Roles & Permissions**: models, repositories, role-permission assignment.
- **Departments & Designations**: full CRUD modules.
- **Leave Types**: full CRUD, 9 types from the product spec seeded.
- **Leave Policies**: accrual-rule subdocument, applicability resolution by
  role/department, notice-period configuration.
- **Leave Balances**: lazy per-user/per-year allocation from the applicable
  policy, atomic deduct/restore/adjust operations.
- **Leave Requests**: working-day calculation (excludes weekends and
  configured holidays), overlap detection, notice-period enforcement
  (with a sickness exemption), manager approval/rejection workflow,
  cancellation with balance restoration, ownership/permission-aware
  access control.
- **Holidays module**: full CRUD, year-range queries.
- **Notifications**: in-app notification service + Nodemailer-backed email
  service (with a dev-mode console fallback when SMTP isn't configured).
- **Audit Logs**: append-only trail wired into every leave-request state
  transition.
- **Security**: Helmet, CORS, global + auth-specific rate limiting, Zod
  validation on every mutating route, httpOnly refresh-token cookies.
- **API documentation**: Swagger/OpenAPI served at `/api-docs`, generated
  from JSDoc annotations on route files.
- **Database seed script**: idempotent; provisions permissions, the four
  system roles, nine leave types, and a Super Admin account.
- **Tests**: Jest + Supertest + mongodb-memory-server; integration suites
  for the full Auth flow and the full Leave Request approval workflow.
- **Infra**: multi-stage production `Dockerfile` for the API, `docker-compose.yml`
  (MongoDB + API active; web/Nginx defined for when the frontend lands),
  Nginx reverse-proxy config, GitHub Actions CI (lint → typecheck → test →
  build → Docker image).
- **Docs**: root `README.md`, `docs/architecture/ARCHITECTURE.md`, this
  changelog, and `TASKS.md` as the standing progress tracker.

### Known limitations (see TASKS.md for the full list)
- Frontend (`apps/web`) not yet started.
- Dashboard, Reports, Settings, Attendance modules not yet started.
- Multi-step approval chains and automated accrual scheduling are modeled
  but not yet implemented end-to-end.
- Dependencies have not been installed/executed in the generating
  environment (no package-registry network access available there).
