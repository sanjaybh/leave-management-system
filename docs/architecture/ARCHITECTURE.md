# Architecture

## Layering (Clean Architecture)

Every backend module under `apps/api/src/modules/<name>/` follows the
same four-folder shape:

- **domain/** — repository *interfaces* (ports) and any pure domain
  types. No framework imports allowed here.
- **application/** — use-case services (the actual business logic) and
  Zod DTOs. Services depend only on domain interfaces, never on
  Mongoose models directly.
- **infrastructure/** — Mongoose models and the concrete repository
  implementations of the domain interfaces (adapters).
- **presentation/** — Express controllers and routers; the only layer
  allowed to know about HTTP (`req`/`res`).

Dependencies point inward: presentation → application → domain.
Infrastructure implements domain interfaces but is wired in only at the
composition root (`apps/api/src/container/index.ts`), so swapping
Mongoose for another store later touches infrastructure + the
container, not application logic or tests.

**Honest caveat:** this port/adapter split is fully formalized (an
explicit `domain/*.repository.interface.ts`) for the Auth and Users
modules, where test substitutability mattered most. The simpler CRUD
modules (Departments, Designations, Leave Types, Leave Policies, Leave
Balances, Leave Requests, Holidays, Notifications, Audit Logs, Roles)
have their services depend on the concrete repository *class* directly
rather than a separate interface — still swappable and still isolated
from Mongoose-specific query code, just without the extra interface
file. Formalizing interfaces for every module is tracked in `TASKS.md`
if strict interface segregation across the board becomes a requirement.

## Dependency injection

A manual, explicit DI container (`container/index.ts`) wires every
repository → service → controller edge in one readable place. This was
chosen over a decorator-based DI framework (e.g. tsyringe) to keep the
object graph visible without "magic", and to make it trivial to swap a
fake repository into a service under test without a DI container at
all (services take their dependencies as constructor arguments).

## Authentication & RBAC

- **Access tokens** are short-lived JWTs whose payload already contains
  the user's resolved permission keys. This means the RBAC middleware
  (`requirePermission`) never needs a database round-trip — at the cost
  that a permission change doesn't take effect until the user's next
  login or token refresh. This tradeoff is intentional for this build;
  revisit if near-real-time permission revocation becomes a requirement.
- **Refresh tokens** are opaque random strings; only their SHA-256 hash
  is ever persisted. Each use rotates the token (old hash → revoked,
  linked to its successor), so a replayed stolen refresh token is
  immediately detectable.

## Leave balance & approval workflow

- A leave balance row is lazily created the first time a user applies
  for a given leave type in a given year, resolved against whichever
  `LeavePolicy` currently applies to that user's role/department.
- Balance **sufficiency is checked at submission time**, but the actual
  deduction happens only on final approval (or immediately if the leave
  type doesn't require approval). This avoids reserving balance for
  requests that might sit pending for days.
- The approval chain is modeled as an ordered array
  (`approvalChain: [{ approverId, order, status }]`) specifically so a
  second approval tier (e.g. HR sign-off above N days) can be added by
  extending `LeaveRequestService.applyLeave`'s chain-building logic,
  without a schema migration.
- Cancellation restores balance only if it had actually been deducted
  (i.e. the request was APPROVED), and only while the leave is still in
  the future.

## What's deliberately deferred

- Multi-level approval chains (data model supports it; only a single
  manager-approval step is wired up today).
- Automated monthly/yearly balance accrual jobs (the `LeavePolicy`
  accrual rule is modeled and stored, but no scheduler runs it yet).
- Dashboard aggregation queries and the Reports module.
- The Next.js frontend, `packages/ui`, and Settings module.

All tracked with rationale in the repo root's `TASKS.md`.
