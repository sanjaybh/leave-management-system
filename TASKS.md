# TASKS

Tracking board for the Leave Management System build. Check items as
they're completed; this file is the resume point if work is interrupted
across sessions.

## Phase 1 — Monorepo & shared packages — ✅ DONE
- [x] pnpm workspace + Turborepo scaffold, root tsconfig/eslint/prettier
- [x] `@lms/types` — shared enums + entity interfaces
- [x] `@lms/config` — Zod-validated env loader + centralized constants
- [x] `@lms/shared` — error hierarchy, logger, async handler, pagination, response helpers

## Phase 2 — Backend core (Auth, RBAC, Users) — ✅ DONE
- [x] Auth: register, login, refresh (with rotation), logout, forgot/reset
      password, email verification
- [x] JWT access tokens with embedded permissions; opaque hashed refresh tokens
- [x] RBAC middleware: `authenticate`, `requirePermission`, `requireRole`
- [x] Users module: CRUD, pagination/filter/search, soft delete
- [x] Roles & Permissions models + repositories
- [x] Seed script: permissions, system roles, leave types, Super Admin

## Phase 3 — Org structure & leave configuration — ✅ DONE
- [x] Departments module (CRUD)
- [x] Designations module (CRUD)
- [x] Leave Types module (CRUD, 9 types per spec)
- [x] Leave Policies module (accrual rule, applicability by role/department, notice period)
- [x] Holidays module (CRUD, year-range query, used by working-day calculation)

## Phase 4 — Leave balances & requests — ✅ DONE
- [x] Leave Balances: lazy allocation from applicable policy, atomic deduct/restore/adjust
- [x] Leave Requests: submission with working-day calculation, overlap detection,
      notice-period enforcement, balance sufficiency check
- [x] Approval workflow: manager approval/rejection, cancellation with balance restore
- [x] Notifications (in-app) wired into every leave-request state transition
- [x] Email service (Nodemailer, dev-mode log fallback when SMTP unset)
- [x] Audit log service wired into create/approve/reject/cancel

## Phase 5 — Tests — 🟡 PARTIAL
- [x] Jest + Supertest + mongodb-memory-server harness
- [x] Auth flow integration suite (register/login/refresh-rotation/logout/forgot-password)
- [x] Leave Request workflow integration suite (submit/approve/reject/cancel/insufficient-balance)
- [ ] Unit tests for Users, Departments, Designations, Leave Types, Leave Policies modules
- [ ] Unit tests for RBAC middleware edge cases (missing token, wrong role, expired token)
- [ ] Frontend component/E2E tests (blocked on Phase 7)
- [ ] Raise `apps/api/jest.config.ts` coverage thresholds back up once the above land

## Phase 6 — Remaining backend modules — ⬜ NOT STARTED
- [ ] **Roles & Permissions admin API**: `RoleRepository`/`PermissionRepository`
      exist and are seeded, but there is no controller/routes yet for
      HR/Admin to create custom roles or reassign permissions at runtime —
      today this only happens via `seed.ts`. Needed to satisfy the
      "Manage Roles" / "Manage Permissions" admin features in the spec.
- [ ] Dashboard module: aggregation endpoints (team leave today, pending approvals count, balance summary)
- [ ] Reports module: leave-by-department, leave-by-type, attrition-adjacent exports (CSV)
- [ ] Settings module: org-wide configurable values (working week, fiscal year start, etc.)
- [ ] Attendance (future-ready stub per spec — model + module skeleton only)
- [ ] Scheduled accrual job (cron or queue-based) that applies `LeavePolicy.accrualRule`
      monthly/yearly instead of only allocating the full annual quota up front
- [ ] Multi-step approval chains (data model already supports it — see ARCHITECTURE.md)

## Phase 7 — Frontend (`apps/web`) — ⬜ NOT STARTED
- [ ] Next.js 15 + React 19 + TypeScript scaffold, TailwindCSS + shadcn/ui setup
- [ ] Auth pages (login, register, forgot/reset password, verify email)
- [ ] Employee: dashboard, apply leave, leave history, balance view, holiday calendar, profile, notifications
- [ ] Manager: approve/reject queue, team calendar, team dashboard
- [ ] HR: employee/department/holiday/policy management, reports, audit logs
- [ ] Admin: roles/permissions management, settings, master data
- [ ] TanStack Query + React Hook Form + Zod wiring against the API
- [ ] Dark mode, responsive layout, loading/error states

## Phase 8 — Infra & docs polish — 🟡 PARTIAL
- [x] `apps/api/Dockerfile` (multi-stage, production-ready)
- [x] `docker-compose.yml` (mongodb + api wired; web + nginx defined but
      inactive until Phase 7 produces `apps/web/Dockerfile`)
- [x] `docker/nginx.conf` reverse proxy skeleton
- [x] `.github/workflows/ci.yml` (lint → typecheck → test → build → docker image)
- [x] `README.md`, `docs/architecture/ARCHITECTURE.md`
- [ ] `apps/web/Dockerfile` once frontend exists
- [ ] ER diagram + sequence diagrams (Mermaid) for docs/architecture
- [ ] `docs/api/` — exported OpenAPI spec snapshot + Postman collection
- [ ] `docs/deployment/` — environment-by-environment deployment guide
- [ ] CI secrets configuration guide (JWT secrets, registry creds) for actual GitHub repo

## Known caveats to resolve before treating this as production-ready
- [ ] Dependencies have **not been installed or executed** in the environment
      this was generated in (no package-registry network access). Run
      `pnpm install`, `pnpm typecheck`, and `pnpm --filter @lms/api test`
      yourself as the first verification step.
- [ ] `pnpm-lock.yaml` does not exist yet — first `pnpm install` will create it;
      commit it for reproducible CI builds.
- [ ] Rotate the seeded Super Admin password immediately in any shared environment.
