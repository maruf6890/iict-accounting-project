# IICT Accounting

IICT Accounting is a full-stack accounting and budget-management system for the Institute of Information and Communication Technology (IICT), Shahjalal University of Science and Technology.

The repository contains a Next.js web application, an Express + TypeScript API, and PostgreSQL migrations/seeds for funds, the chart of accounts, banking, accounting periods, budgets, income, expenditure, users, permissions, API keys, activity logs, and Bengali PDF reports.

## Features

- Role- and permission-based staff accounts
- Profile photos, approval signatures, password changes, and account activity
- Fund control and fund-scoped account-head trees
- Banks, branches, and bank accounts
- Accounting-period creation, closing, and reopening
- Draft, submitted, approved, rejected, revised, and archived budget workflows
- Income and expenditure group/category/line-item editing
- Income and expenditure totals grouped by accounting period
- Bengali PDF budget reports rendered with Chromium and Noto Sans Bengali
- Read-only external API access through revocable API keys
- Interactive OpenAPI 3 documentation with Scalar
- Seeded IICT funds, account heads, banks, branches, and the 2026-27 budget draft

## Technology stack

| Area | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, Radix UI, React Hook Form, Zod |
| Backend | Node.js 22, Express 4, TypeScript, Zod, pg |
| Database | PostgreSQL 16 |
| Authentication | Argon2, JWT access/refresh tokens, rotating sessions |
| API documentation | OpenAPI 3 and Scalar |
| PDF | Puppeteer, system Chromium, HTML/CSS, Noto Sans Bengali |
| Containers | Docker, Docker Compose |

## Repository layout

```text
.
|-- frontend/
|   |-- src/app/           Next.js routes and layouts
|   |-- src/components/    UI and feature components
|   `-- src/lib/           API clients, types, schemas, and utilities
|-- backend/
|   |-- src/modules/       Domain controllers, services, repositories, and routes
|   |-- src/db/migrations/ PostgreSQL schema migrations
|   |-- src/db/seeds/      Idempotent seed runner and seed data
|   |-- src/db/sample-data/ IICT budget data and loader
|   |-- src/openapi/       OpenAPI registry and document generation
|   `-- src/utils/         Auth, upload, formatting, and error utilities
|-- docker-compose.yml     PostgreSQL, backend, and frontend services
|-- package.json           Root development commands
`-- .env.example           Docker environment template
```

## Quick start with Docker

Docker is the recommended way to run the complete system.

1. Copy the environment template:

   ```bash
   copy .env.example .env
   ```

2. Set strong secrets and the first-admin password in `.env`:

   ```dotenv
   JWT_ACCESS_SECRET=<random string of at least 32 characters>
   JWT_REFRESH_SECRET=<different random string of at least 32 characters>
   SEED_ADMIN_PASSWORD=<initial admin password, at least 8 characters>
   ```

   Generate suitable secrets with PowerShell:

   ```powershell
   -join ((1..48) | ForEach-Object { '{0:X}' -f (Get-Random -Maximum 16) })
   ```

   Alternatively, on Git Bash or WSL:

   ```bash
   openssl rand -hex 32
   openssl rand -hex 32
   ```

3. Build and start the services:

   ```bash
   docker compose up -d --build
   ```

Docker automatically waits for PostgreSQL, runs migrations and seeds, and starts the backend and frontend.

| Service | URL |
|---|---|
| Web application | http://localhost:3000 |
| Backend API | http://localhost:4100 |
| API health check | http://localhost:4100/health |
| Interactive API docs | http://localhost:4100/docs |
| OpenAPI JSON | http://localhost:4100/openapi.json |

Sign in with `admin@iict.local` and the `SEED_ADMIN_PASSWORD` used in `.env`, then change the password from the profile page.

## Docker configuration

Optional settings in the root `.env` file:

| Variable | Default | Purpose |
|---|---|---|
| `POSTGRES_PASSWORD` | `postgres` | PostgreSQL password |
| `SEED_ADMIN_EMAIL` | `admin@iict.local` | Initial director account email |
| `SEED_ADMIN_PASSWORD` | Required | Initial director account password |
| `FRONTEND_PORT` | `3000` | Host port for the Next.js app |
| `BACKEND_PORT` | `4100` | Host port for the Express API |
| `API_DOCS_URL` | `http://localhost:<BACKEND_PORT>/docs` | Browser-facing API docs link shown in the frontend |

Persistent Docker volumes:

- `db-data` stores PostgreSQL data.
- `uploads-data` stores profile photos and approval signatures.

Useful commands:

```bash
# Follow service logs
docker compose logs -f

# Stop the services while preserving data and uploads
docker compose down

# Rebuild and restart
docker compose up -d --build

# Manually run the IICT sample-budget loader
docker compose exec backend npm run load:sample-budget

# Remove containers and all application data
docker compose down -v
```

`docker compose down -v` is destructive: it deletes both PostgreSQL data and uploaded files.

## Running locally

Requirements:

- Node.js 22
- PostgreSQL 16 or compatible PostgreSQL
- A system Chrome/Chromium installation if Puppeteer PDF rendering is not working after a local install

### 1. Install dependencies

From the repository root:

```bash
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure the backend

Copy `backend/.env.example` to `backend/.env`, then set at least:

- `DATABASE_URL`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `SEED_ADMIN_PASSWORD`

Example:

```dotenv
NODE_ENV=development
PORT=4100
API_PREFIX=/api/v1
CORS_ORIGIN=http://localhost:3000
DATABASE_URL=postgres://postgres:postgres@localhost:5432/iict_budget
PGSSLMODE=disable
JWT_ACCESS_SECRET=<at least 32 characters>
JWT_REFRESH_SECRET=<at least 32 characters>
SEED_ADMIN_EMAIL=admin@iict.local
SEED_ADMIN_PASSWORD=<at least 8 characters>
```

Create an empty PostgreSQL database named `iict_budget` before migrating.

### 3. Migrate and seed

```bash
npm run migrate:up
npm run seed
npm run dev:backend
```

Run migrations again after pulling schema changes. Local databases do not upgrade automatically.

For the frontend, use another terminal:

```bash
npm run dev:frontend
```

The frontend runs at http://localhost:3000 and the backend at http://localhost:4100.

To use a backend address other than `http://localhost:4100`, set `BACKEND_URL` in the frontend process and restart Next.js:

```bash
set BACKEND_URL=http://localhost:4100
npm run dev:frontend
```

## Root scripts

| Command | Purpose |
|---|---|
| `npm run dev:backend` | Start the backend with file watching |
| `npm run dev:frontend` | Start the Next.js development server |
| `npm run migrate:up` | Apply PostgreSQL migrations |
| `npm run migrate:down` | Roll back one migration batch |
| `npm run seed` | Apply idempotent database seeds |

### Backend scripts

Run these with `npm --prefix backend run <script>`, or from `backend/`.

| Script | Purpose |
|---|---|
| `dev` | Start the backend in watch mode |
| `build` | Compile the backend with TypeScript |
| `start` | Run compiled `dist/server.js` |
| `typecheck` | Check backend types without emitting files |
| `lint` | Lint backend TypeScript |
| `migrate:up` | Apply migrations |
| `migrate:down` | Roll back migrations |
| `migrate:create` | Create a migration file |
| `seed` | Run database seeds |
| `openapi:generate` | Generate the OpenAPI JSON document |
| `load:sample-budget` | Refresh an existing IICT draft budget from sample data |

### Frontend scripts

Run these with `npm --prefix frontend run <script>`, or from `frontend/`.

| Script | Purpose |
|---|---|
| `dev` | Start Next.js in development mode |
| `build` | Create a production build |
| `start` | Start the production build |
| `lint` | Run Next.js ESLint rules |

## Application areas

### Dashboard

The dashboard provides quick actions based on the signed-in user's permissions.

### Fund Control

Funds own account-head groups and chart-of-account entries. The interface supports listing, creating, editing, retiring, and deleting empty funds. A fund with account-head data cannot be deleted and should be marked inactive instead.

### Chart of Accounts

The chart-of-accounts area provides the fund-scoped hierarchy of account types, account-head groups, and leaf account heads.

### Banking

The banking module manages:

- Banks
- Bank branches
- Bank accounts linked to a fund and account head

### Accounting Periods

Accounting periods can be created, edited, closed, reopened, and removed according to the budget-period rules enforced by the API.

### Budgets

Budgets contain the full income and expenditure structure and support:

- Creation and editing of DRAFT budgets
- Whole-section replacement of income or expenditure in one transaction
- Draft submission
- Approval or rejection
- Revision from REJECTED back to DRAFT
- Archiving
- Budget summaries grouped by approved, actual, revised, and proposed period values
- Bengali PDF download and print

Budget writes are blocked outside the DRAFT state. A few workflow actions require stronger permissions:

| Action | Permission |
|---|---|
| Create/edit funds, periods, banking, budgets, income, and expenditure | `edit_budget` |
| Submit/revise/archive budgets | `edit_budget` |
| Approve/reject budgets | `audit_budget_bills` |
| Manage users and API keys | `manage_user` |
| View audit activity | `audit_log` |

The `director` role is a super-role and bypasses these permission checks.

### User Accounts

Directors and users with `manage_user` can create accounts, edit account details, assign permissions, deactivate users, and review account access.

The standard roles are `director`, `officer`, `accountant`, `teacher`, and `guest`.

### Profile

Every signed-in user can update their name and phone number, change password, upload/remove a profile photo or approval signature, and view recent account activity.

The password policy requires at least 8 characters with lowercase, uppercase, and numeric characters.

### API Keys

Users with `manage_user` can issue named read-only API keys and revoke them. API keys read funds, account heads, groups, and bank accounts using the `X-API-Key` header. They cannot perform writes.

Example:

```bash
curl -H "X-API-Key: iict_<key>" http://localhost:4100/api/v1/funds/78754/tree
```

The plaintext key is displayed once at creation and is stored as a hash.

## Authentication and security

- Short-lived JWT access tokens, valid for 15 minutes by default
- Rotating refresh tokens, valid for 30 days by default
- Refresh-token revocation and replay protection
- Password hashing with Argon2
- Database re-checking of account status, role, and permissions on each authenticated request
- Login rate limiting: 10 attempts per 15-minute window
- Baseline API rate limiting: 300 requests per 15-minute window
- Helmet security headers and CORS restrictions
- Zod validation for API request bodies and parameters
- Uploaded files stored outside the source tree

For browser deployments behind a reverse proxy, make sure `X-Forwarded-For` is set by the proxy. The backend uses proxy client information for login rate limiting and request logging.

## Database

Migrations live in `backend/src/db/migrations/`. They create the PostgreSQL schema for users, permissions, sessions, activity, account types, funds, account heads, accounting periods, budgets, income, expenditure, banking, and API keys.

The migration/seed startup flow is:

1. Wait for PostgreSQL health
2. Run `npm run migrate:up`
3. Run `npm run seed`
4. Start the API

Seeds are tracked in `_seed_history` and are idempotent. Re-running the seed command skips already-applied seeds.

## Seed data

| Seed | Adds |
|---|---|
| `001_admin_and_permissions` | Four permissions and the initial director account |
| `002_reference_data_check` | Income, expense, asset, and liability account types |
| `003_funds_and_gl_index` | Five funds and the IICT revenue/general-ledger index |
| `004_banks_and_branches` | Five banks and five branches |
| `005_iict_budget_2026_27` | IICT 2025-26 revised / 2026-27 original budget draft |

Seeded funds:

- `78754` — Further Development of SUST
- `10001` — Revenue
- `10002` — Capital Fund
- `10003` — Benevolent Fund
- `10004` — Provident Fund

The `003` seed imports 7 account-head groups and 92 account heads under the Revenue fund. Bank accounts and uploaded images are not seeded because they require environment-specific setup.

## IICT budget and PDF reports

The `2026-27` budget data comes from [backend/src/db/sample-data/iict-budget-2026-27.ts](backend/src/db/sample-data/iict-budget-2026-27.ts). It was transcribed from the photographed institute budget; figures marked `VERIFY` in that file need manual confirmation against the source.

The seed does not overwrite an existing budget with the same title. To refresh an existing DRAFT budget after correcting the sample-data file:

```bash
npm --prefix backend run load:sample-budget
```

or:

```bash
docker compose exec backend npm run load:sample-budget
```

Only a DRAFT budget can be updated by this loader.

`GET /api/v1/budgets/:id/pdf` renders a landscape A4 PDF with:

- Institute and university letterhead
- Income and expenditure summaries
- A full group → category → line-item breakdown
- Period totals
- Batch/count/rate or quantity/unit/rate annotations where available
- The approver's name, title, approval date, and uploaded signature after approval

Puppeteer uses the bundled Chromium downloaded on a normal local install or the system Chromium configured in the Docker image. Set `PUPPETEER_EXECUTABLE_PATH` in `backend/.env` to override the executable on a locked-down host.

## API overview

The complete request/response schema is available at `/docs`.

Major route groups:

| Area | Base path |
|---|---|
| Health and docs | `/health`, `/docs`, `/openapi.json` |
| Authentication | `/api/v1/auth` |
| Users and permissions | `/api/v1/users`, `/api/v1/permissions` |
| Funds and account heads | `/api/v1/funds`, `/api/v1/account-heads` |
| API keys | `/api/v1/api-keys` |
| Banking | `/api/v1/banks`, `/api/v1/bank-branches`, `/api/v1/bank-accounts` |
| Accounting periods | `/api/v1/accounting-periods` |
| Budgets | `/api/v1/budgets` |
| Income structure | `/api/v1/income-groups`, `/income-categories`, `/income-line-items` |
| Expenditure structure | `/api/v1/expense-groups`, `/expense-categories`, `/expense-line-items` |

Authenticated browser requests use `Authorization: Bearer <access-token>`. External read requests use `X-API-Key: <key>`.

## Build and validation

Before a deployment or pull request:

```bash
npm --prefix backend run typecheck
npm --prefix backend run lint
npm --prefix backend run build
npm --prefix frontend run lint
npm --prefix frontend run build
```

The backend migration and seed commands also provide a direct PostgreSQL integration check:

```bash
npm run migrate:up
npm run seed
```

## Troubleshooting

### Backend cannot connect to PostgreSQL

- Confirm `DATABASE_URL` is reachable from the process or container.
- In Docker, the configured database host is `db`, not `localhost`.
- Check PostgreSQL health with `docker compose ps`.

### Frontend cannot reach the backend

- Local default: `BACKEND_URL=http://localhost:4100`
- Docker default: `BACKEND_URL=http://backend:4100`
- Restart Next.js after changing `BACKEND_URL`.

### CORS errors

Set `CORS_ORIGIN` in `backend/.env` to the exact browser origin. The default Docker origin is `http://localhost:<FRONTEND_PORT>`.

### PDF generation fails

- Confirm Chromium is installed.
- Docker already installs Chromium and sets `PUPPETEER_EXECUTABLE_PATH`.
- Locally, set `PUPPETEER_EXECUTABLE_PATH` to the system executable.

### Forgot-password or email verification

The corresponding frontend routes are present, but password-reset and email-verification delivery are not implemented yet. Password changes are available through the signed-in profile page.
