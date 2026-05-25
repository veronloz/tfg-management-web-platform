# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TFG Management Platform — a full-stack web app for managing Final Year Projects (TFGs) at a university. Supports three roles: **STUDENT**, **PROFESSOR**, and **COORDINATOR**, each with different views and permissions.

## Commands

### Backend (`/backend`)

```bash
# Install dependencies
npm install

# First-time setup: migrate SQLite schema, generate client, and seed data
npm run db:setup

# Or run steps individually:
npm run migrate:sqlite   # apply schema changes to dev.db
npm run generate:sqlite  # regenerate Prisma client
npm run seed             # seed mentions, professors, students, proposals

# Start dev server (default port 3000)
node src/index.js

# Run tests (Jest + Supertest, isolated test.db)
npm test
```

Requires a `.env` file with:
```
DATABASE_URL="file:./prisma/sqlite/dev.db"
JWT_SECRET="your_secret"
STUDENT_EMAIL_DOMAINS="uab.cat,autonoma.cat"
```

### Frontend (`/frontend`)

```bash
npm install
npm run dev        # Vite dev server (default port 5173)
npm run build      # Production bundle
npm run lint       # ESLint
```

Tests use Jest + Supertest. Run with `npm test`. Each run creates an isolated `test.db` (set up/torn down via `globalSetup`/`globalTeardown`).

## Architecture

This is a monorepo with two independent packages:

```
/backend   — Express 5 + Prisma (SQLite local / MySQL prod)
/frontend  — React 19 + Vite + React Router 7
```

### Backend

Split into two files:

- [backend/src/index.js](backend/src/index.js) — validates required env vars, starts the HTTP server
- [backend/src/app.js](backend/src/app.js) — Express app; mounts CORS, JSON body parser, and all routes under `/api`

- **Routes** ([backend/src/routes/](backend/src/routes/)) — thin files that wire HTTP methods to controllers
- **Controllers** ([backend/src/controllers/](backend/src/controllers/)) — all business logic lives here
- **Middlewares** ([backend/src/middlewares/auth.middleware.js](backend/src/middlewares/auth.middleware.js)) — `verifyToken` (JWT check) and `verifyRole(...roles)` (RBAC); applied per-route in route files

### Frontend

Entry point: [frontend/src/App.jsx](frontend/src/App.jsx) defines all React Router routes.

- **AuthContext** ([frontend/src/context/AuthContext.jsx](frontend/src/context/AuthContext.jsx)) — global auth state; provides `user`, `token`, `login()`, `logout()`
- **ProtectedRoute** ([frontend/src/components/ProtectedRoute.jsx](frontend/src/components/ProtectedRoute.jsx)) — wraps routes that require authentication or a specific role
- **api.js** ([frontend/src/services/api.js](frontend/src/services/api.js)) — Axios instance; automatically attaches the JWT `Authorization` header and calls `logout()` on 401

### Database (Prisma)

Two schema files — same models, different providers:

- **[backend/prisma/schema.prisma](backend/prisma/schema.prisma)** — `provider = "sqlite"`, for local dev. No `@db.*` native-type annotations.
- **[backend/prisma/schema.mysql.prisma](backend/prisma/schema.mysql.prisma)** — `provider = "mysql"`, for production. Includes all `@db.*` annotations.

Local dev workflow (SQLite, no migration files):

```bash
npx prisma db push          # apply schema changes to dev.db
npx prisma generate         # regenerate client after schema changes
```

Production workflow (MySQL):

```bash
npx prisma migrate deploy --schema prisma/schema.mysql.prisma
```

When changing the schema, update **both** files to keep them in sync.

Local `.env`:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your_secret"
```

Key models and relationships:

- **User** — has a `role` (STUDENT | PROFESSOR | COORDINATOR). Students belong to one `Mention`; Professors belong to many via `ProfessorMention`.
- **Proposal** — lifecycle: `PENDING → REJECTED | OPEN_FOR_TUTORING → OPEN_FOR_INSCRIPTION → CLOSED`. Has a `creator` (User), optional `tutor` (User), and selected students via `TfgSelection`.
- **Mention** — academic specialization (e.g., Software Engineering). Used to match proposals, professors, and students.
- **TfgSelection** — student's ranked preferences (priority 1–N) for proposals.

### Auth Flow

1. Login returns a JWT stored in `localStorage`.
2. Every API request includes `Authorization: Bearer <token>`.
3. Backend `verifyToken` middleware validates the JWT and attaches `req.user`.
4. `verifyRole` middleware on sensitive endpoints enforces role restrictions.
5. A 401 from any endpoint triggers auto-logout via the Axios interceptor.
