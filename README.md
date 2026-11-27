# iict-accounting
# iict-accounting-project

## Run with Docker

```bash
cp .env.example .env   # then set JWT_ACCESS_SECRET and JWT_REFRESH_SECRET (openssl rand -hex 32)
                       # and SEED_ADMIN_PASSWORD
docker compose up -d --build
```

- Frontend: http://localhost:3000 — sign in with `admin@iict.local` and your `SEED_ADMIN_PASSWORD` from `.env`
- Backend API: http://localhost:4100, docs at http://localhost:4100/docs
- Migrations and all seeds (see below) run automatically when the backend container starts.
- Uploaded profile photos and signatures live in the `uploads-data` volume.
- Postgres data lives in the `db-data` volume; `docker compose down -v` wipes it.
- Change `FRONTEND_PORT` / `BACKEND_PORT` in `.env` if those ports are taken.

## Run locally (without Docker)

Needs Node 22 and a local PostgreSQL. Set `DATABASE_URL`, the JWT secrets and `SEED_ADMIN_PASSWORD`
in `backend/.env` (copy `backend/.env.example`), then from the project root:

```bash
npm --prefix backend install && npm --prefix frontend install
npm run migrate:up      # create/upgrade the tables
npm run seed            # load the seed data below
npm run dev:backend     # http://localhost:4100
npm run dev:frontend    # http://localhost:3000
```

The browser doesn't call the backend directly: the Next.js server does, through a server action
(`frontend/src/lib/api/backend-action.ts`), and `frontend/src/app/uploads` serves uploaded images.
If the backend isn't at `http://localhost:4100`, set `BACKEND_URL` for the frontend and restart it.
In production, put a reverse proxy in front of the frontend that sets `X-Forwarded-For` itself, because
the backend's sign-in rate limit relies on that header.

Run `npm run migrate:up` again after pulling new code; the local database doesn't upgrade itself.

## Seed data

`npm run seed` (and every Docker start) runs these once per database; already-applied seeds are skipped.

| Seed | Adds |
|---|---|
| `001_admin_and_permissions` | The 4 permissions and the director account, from `SEED_ADMIN_*` in `.env` (`SEED_ADMIN_PASSWORD` is required the first time) |
| `002_reference_data_check` | Account types: income, expense, asset, liability |
| `003_funds_and_gl_index` | 5 funds (78754, 10001–10004) and the IICT GL index (7 groups, 92 heads) under 10001 Revenue |
| `004_banks_and_branches` | 5 banks and their branches |
| `005_iict_budget_2026_27` | The IICT 2025-26 revised / 2026-27 original budget, as a **Draft** |

Not seeded: bank accounts (each needs a fund and an account head), and photos/signatures (uploaded per user on the Profile page).

### The IICT budget

The budget in seed `005` was transcribed from the photographed paper budget and lives in
[`backend/src/db/sample-data/iict-budget-2026-27.ts`](backend/src/db/sample-data/iict-budget-2026-27.ts).
Income matches the paper's printed totals; a few hard-to-read expenditure figures are marked `VERIFY` there.

- The seed never overwrites: if a budget with the same title already exists, it's left alone.
- After correcting figures in the data file, push them into the existing draft with:

  ```bash
  npm --prefix backend run load:sample-budget
  ```

  (In Docker: `docker compose exec backend npm run load:sample-budget`.) Only a draft can be updated this way.

### Budget PDF

`GET /api/v1/budgets/:id/pdf` (the Download/Print buttons in the app) renders the budget in the paper budget's layout:
summaries, then the detailed income and expenditure pages. Once a budget is **approved**, the PDF shows the approver's
signature (uploaded on their Profile page), name, title and approval date; before that it has a blank signature line.
