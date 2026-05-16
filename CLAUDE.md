# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TFG Management Platform — a full-stack web app for managing Final Year Projects (TFGs) at a university. Supports three roles: **STUDENT**, **PROFESSOR**, and **COORDINATOR**, each with different views and permissions.

## Commands

### Backend (`/backend`)

```bash
# Install dependencies
npm install

# Run database migrations + generate Prisma client
npx prisma migrate dev

# Seed initial data (coordinators, professors, students, mentions, proposals)
npm run seed

# Start dev server (default port 3000)
node src/index.js
```

Requires a `.env` file with:
```
DATABASE_URL="mysql://user:pass@localhost:3306/tfg_db"
JWT_SECRET="your_secret"
```

### Frontend (`/frontend`)

```bash
npm install
npm run dev        # Vite dev server (default port 5173)
npm run build      # Production bundle
npm run lint       # ESLint
```

No tests are configured yet — the backend `npm test` script is a placeholder.

## Architecture

This is a monorepo with two independent packages:

```
/backend   — Express 5 + Prisma + MySQL
/frontend  — React 19 + Vite + React Router 7
```

### Backend

Entry point: [backend/src/index.js](backend/src/index.js) mounts all routes under `/api`.

- **Routes** ([backend/src/routes/](backend/src/routes/)) — thin files that wire HTTP methods to controllers
- **Controllers** ([backend/src/controllers/](backend/src/controllers/)) — all business logic lives here
- **Middlewares** ([backend/src/middlewares/auth.middleware.js](backend/src/middlewares/auth.middleware.js)) — `verifyToken` (JWT check) and `verifyRole(...roles)` (RBAC); applied per-route in route files

### Frontend

Entry point: [frontend/src/App.jsx](frontend/src/App.jsx) defines all React Router routes.

- **AuthContext** ([frontend/src/context/AuthContext.jsx](frontend/src/context/AuthContext.jsx)) — global auth state; provides `user`, `token`, `login()`, `logout()`
- **ProtectedRoute** ([frontend/src/components/ProtectedRoute.jsx](frontend/src/components/ProtectedRoute.jsx)) — wraps routes that require authentication or a specific role
- **api.js** ([frontend/src/services/api.js](frontend/src/services/api.js)) — Axios instance; automatically attaches the JWT `Authorization` header and calls `logout()` on 401

### Database (Prisma)

Schema: [backend/prisma/schema.prisma](backend/prisma/schema.prisma)

Key models and relationships:
- **User** — has a `role` (STUDENT | PROFESSOR | COORDINATOR). Students belong to one `Mention`; Professors belong to many via `ProfessorMention`.
- **Proposal** — lifecycle: `PENDING_VALIDATION → REJECTED | WITHOUT_TUTOR → TUTOR_ASSIGNED → STUDENT_ASSIGNED`. Has a `creator` (User), optional `tutor` (User), and selected students via `TfgSelection`.
- **Mention** — academic specialization (e.g., Software Engineering). Used to match proposals, professors, and students.
- **TfgSelection** — student's ranked preferences (priority 1–N) for proposals.

After any schema change, run `npx prisma migrate dev` (generates migration + regenerates client).

### Auth Flow

1. Login returns a JWT stored in `localStorage`.
2. Every API request includes `Authorization: Bearer <token>`.
3. Backend `verifyToken` middleware validates the JWT and attaches `req.user`.
4. `verifyRole` middleware on sensitive endpoints enforces role restrictions.
5. A 401 from any endpoint triggers auto-logout via the Axios interceptor.
