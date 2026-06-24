# TFG Management Platform

A full-stack web application for managing Final Year Projects (*Trabajos de Fin de Grado* / TFGs) at a university. It coordinates the complete lifecycle of a project proposal — from creation and validation, through tutor assignment, to student inscription — across three roles with distinct views and permissions:

- **STUDENT** — browses open proposals, ranks preferences, and commits a final selection.
- **PROFESSOR** — creates proposals, offers tutoring, and assigns students to their projects.
- **COORDINATOR** — validates proposals, manages professors' mentions, oversees the dashboard, and exports assignments.

## Tech Stack

| Layer       | Technologies                                                                 |
| ----------- | ---------------------------------------------------------------------------- |
| Backend     | Node.js, Express 5, Prisma ORM, JWT auth, bcrypt, Nodemailer, ExcelJS        |
| Frontend    | React 19, Vite, React Router 7, PrimeReact, i18next, dnd-kit, Quill, Axios   |
| Database    | SQLite (local dev) · MySQL (production)                                       |
| Testing     | Jest + Supertest (backend) · Playwright (frontend E2E)                        |

## Repository Layout

This is a monorepo with two independent packages:

```
/backend    — Express + Prisma REST API
/frontend   — React + Vite single-page application
/docs       — project documentation / progress reports
docker-compose.yml  — local MySQL instance
Makefile            — convenience targets for DB + dev server
```

## Prerequisites

- Node.js 18+
- npm
- A **MySQL** server (the default and recommended setup). You can use a MySQL instance installed locally, or spin one up with Docker (see [Optional: MySQL via Docker](#optional-mysql-via-docker)).

> SQLite is also supported as an **optional** lightweight alternative for quick local dev without a MySQL server — see [Optional: SQLite for local dev](#optional-sqlite-for-local-dev). The default workflow targets MySQL.

## Getting Started

### 1. Backend

```bash
cd backend
npm install
```

Create a `.env` file pointing at your MySQL database:

```env
DATABASE_URL="mysql://user:password@localhost:3306/tfg_platform"
JWT_SECRET="your_secret"
STUDENT_EMAIL_DOMAINS="uab.cat,autonoma.cat"
```

First-time setup (apply migrations to MySQL, generate the Prisma client, and seed data):

```bash
npm run db:setup
```

Start the dev server (default port **3000**):

```bash
node src/index.js
# or, with auto-reload:
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev        # Vite dev server (default port 5173)
```

Other frontend scripts:

```bash
npm run build      # Production bundle
npm run lint       # ESLint
npm run preview    # Preview the production build
```

## Database

The project runs on **MySQL** by default. Prisma is configured with two schema files that share the same models but target different providers:

- **`prisma/schema.prisma`** — `provider = "mysql"`. **This is the main schema** used for both local development and production. Includes `@db.*` native-type annotations.
- **`prisma/sqlite/schema.prisma`** — `provider = "sqlite"`. Optional; used by the test suite and as a lightweight local-dev alternative (see below).

> If you change the schema, update **both** files to keep them in sync.

### MySQL (default)

With `DATABASE_URL` pointing at your MySQL server, the usual commands are:

```bash
npm run db:setup          # apply migrations + generate client + seed (first-time setup)
npm run migrate:mysql     # apply schema changes
npm run generate:mysql    # regenerate the Prisma client
npm run seed              # seed mentions, professors, students, proposals
npm run studio:mysql      # open Prisma Studio
```

For production, apply migrations with `prisma migrate deploy`:

```bash
npx prisma migrate deploy --schema prisma/schema.prisma
```

#### Optional: MySQL via Docker

If you don't have a MySQL server installed, the bundled `docker-compose.yml` provides one:

```bash
docker compose up -d      # start a MySQL container on port 3306
# or, via the Makefile:
make db                   # same thing
make dev                  # migrate (MySQL) + start the server
```

> The `Makefile` reads its MySQL connection string from the `MYSQL_URL` variable at the top — adjust it to match your credentials.

### Optional: SQLite for local dev

SQLite is **not required**. It exists as a zero-setup option for contributors who want to run the app without provisioning MySQL. To use it, point `DATABASE_URL` at a file (e.g. `file:./prisma/sqlite/dev.db`) and run:

```bash
npm run migrate:sqlite    # apply schema changes to dev.db
npm run generate:sqlite   # regenerate the Prisma client against the SQLite schema
npm run seed              # seed data
npm run studio:sqlite     # open Prisma Studio
# or, via the Makefile:
make dev-sqlite           # push the SQLite schema + start the server
```

The `npm run db:sqlite` / `npm run db:mysql` helper scripts (backed by `scripts/db-mode.js`) switch the active Prisma client between providers.

### Core Models

- **User** — has a `role` (STUDENT | PROFESSOR | COORDINATOR). Students belong to one `Mention`; Professors belong to many via `ProfessorMention`.
- **Proposal** — lifecycle: `PENDING → REJECTED | OPEN_FOR_TUTORING → OPEN_FOR_INSCRIPTION → CLOSED`. Has a `creator`, an optional `tutor`, and selected students via `TfgSelection`.
- **Mention** — academic specialization (e.g., Software Engineering). Used to match proposals, professors, and students.
- **TfgSelection** — a student's ranked preferences (priority 1–N) for proposals.

## Authentication

1. Login returns a JWT stored in `localStorage`.
2. Every API request includes an `Authorization: Bearer <token>` header (attached automatically by the Axios instance).
3. The backend `verifyToken` middleware validates the JWT and attaches `req.user`.
4. The `verifyRole(...roles)` middleware enforces role restrictions (RBAC) on sensitive endpoints.
5. A `401` from any endpoint triggers an automatic logout via the Axios interceptor.

## API Overview

All routes are mounted under `/api`.

### `/api/auth`
| Method | Path           | Description                          |
| ------ | -------------- | ------------------------------------ |
| POST   | `/register`    | Register a new user                  |
| POST   | `/login`       | Authenticate and receive a JWT       |
| GET    | `/all-mentions`| List all mentions (public)           |
| GET    | `/me`          | Current authenticated user           |

### `/api/proposals`
| Method | Path                       | Roles                          | Description                          |
| ------ | -------------------------- | ------------------------------ | ------------------------------------ |
| POST   | `/`                        | STUDENT, PROFESSOR, COORDINATOR| Create a proposal                    |
| GET    | `/`                        | any                            | List all proposals                   |
| GET    | `/available-for-tutoring`  | PROFESSOR                      | Proposals open for tutoring          |
| GET    | `/available-for-selection` | STUDENT                        | Proposals open for inscription       |
| GET    | `/mine-with-selections`    | PROFESSOR, COORDINATOR         | Own proposals with student selections|
| GET    | `/:id`                     | any                            | Proposal detail                      |
| PATCH  | `/:id`                     | STUDENT                        | Update a proposal                    |
| PATCH  | `/:id/validate`            | COORDINATOR                    | Validate / reject a proposal         |
| PATCH  | `/:id/tutor`               | PROFESSOR, COORDINATOR         | Offer / assign tutoring              |
| PATCH  | `/:id/assign-student`      | PROFESSOR, COORDINATOR         | Assign a student to the proposal     |
| DELETE | `/:id`                     | any                            | Delete a proposal                    |

### `/api/selections`
| Method | Path        | Roles   | Description                       |
| ------ | ----------- | ------- | --------------------------------- |
| GET    | `/mine`     | STUDENT | Current student's selections      |
| POST   | `/`         | STUDENT | Add a proposal to preferences     |
| POST   | `/commit`   | STUDENT | Commit the final selection        |
| PATCH  | `/reorder`  | STUDENT | Reorder ranked preferences        |
| DELETE | `/:id`      | STUDENT | Remove a selection                |

### `/api/dashboard` (COORDINATOR only)
| Method | Path                       | Description                           |
| ------ | -------------------------- | ------------------------------------- |
| GET    | `/`                        | Dashboard overview                    |
| GET    | `/students`                | Registered students                   |
| GET    | `/professors`              | Registered professors                 |
| GET    | `/mentions`                | Mentions                              |
| PUT    | `/professors/:id/mentions` | Update a professor's mentions         |
| GET    | `/export`                  | Export assignments to Excel           |

### `/api/professors`
| Method | Path             | Roles       | Description                  |
| ------ | ---------------- | ----------- | ---------------------------- |
| PATCH  | `/:id/mentions`  | COORDINATOR | Assign mentions to professor |

## Testing

### Backend (Jest + Supertest)

The test suite runs against an isolated **SQLite** `test.db` so it needs no running MySQL server. The DB is created, seeded, and torn down automatically on every run via `globalSetup` / `globalTeardown`.

```bash
cd backend
npm test
```

### Frontend (Playwright E2E)

```bash
cd frontend
npm run test:e2e          # seed the DB, then run Playwright against SQLite
npm run test:e2e:ui       # interactive UI mode
npm run test:e2e:headed   # headed browser
npm run test:e2e:report   # open the last HTML report
```

## Architecture Notes

### Backend

- **Entry point** — `src/index.js` validates required env vars and starts the HTTP server; `src/app.js` configures the Express app (CORS, JSON body parser, Morgan logging) and mounts all routes under `/api`.
- **Routes** (`src/routes/`) — thin files wiring HTTP methods to controllers.
- **Controllers** (`src/controllers/`) — all business logic, including Excel export.
- **Middlewares** (`src/middlewares/auth.middleware.js`) — `verifyToken` and `verifyRole(...roles)`, applied per route.

### Frontend

- **Entry point** — `src/App.jsx` defines all React Router routes.
- **AuthContext** (`src/context/AuthContext.jsx`) — global auth state: `user`, `token`, `login()`, `logout()`.
- **ProtectedRoute** (`src/components/ProtectedRoute.jsx`) — guards routes requiring authentication or a specific role.
- **api.js** (`src/services/api.js`) — Axios instance attaching the JWT header and handling 401 auto-logout.
- **i18n** (`src/i18n/`) — internationalization via i18next.
