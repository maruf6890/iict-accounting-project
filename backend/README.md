# IICT Budget Backend

Express + TypeScript API for authentication, user management, and (next up) the
budget/income/expense workflows described in `db.sql`.

## Stack

- **Express 4** + **TypeScript**
- **PostgreSQL** via `pg`, migrations via `node-pg-migrate` (TS migration files)
- **zod** for request validation (`middleware/validate.ts`) and as the single
  source of truth for OpenAPI schemas
- **@asteasolutions/zod-to-openapi** to generate the OpenAPI 3 document from
  those same zod schemas — routes and docs can't drift apart
- **@scalar/express-api-reference** to serve interactive docs at `/docs`
- **argon2id** password hashing, **JWT** access + rotating refresh tokens
  backed by a `user_sessions` table (so refresh tokens can be revoked)
- **pino** structured logging, **helmet**, **cors**, **express-rate-limit**

## Getting started

```bash
cp .env.example .env      # then edit DATABASE_URL, JWT secrets, seed admin creds
npm install

npm run migrate:up        # creates all tables/triggers/views
npm run seed               # idempotent: admin, funds + GL index, banks, IICT budget (see the root README)

npm run dev                 # http://localhost:4000, docs at /docs
```

Verified locally end-to-end: migrations run clean against Postgres 16, seeds
are idempotent (safe to re-run), and login / refresh-rotation / permission
enforcement / validation / conflict handling all behave as designed against
a live server.

## Project layout

```
src/
  config/        env (zod-validated), pg pool + query/transaction helpers, logger
  middleware/    validate(), requireAuth/requirePermission/requireRole, error handler
  utils/         ApiError, asyncHandler, password hashing, JWT signing
  modules/
    auth/        login, refresh, logout, /me, change-password
    users/       CRUD + pagination/filtering + permission assignment
    permissions/ read-only permission listing
  openapi/       shared registry + document generator
  db/
    migrations/  node-pg-migrate TS migrations (one file per schema area)
    seeds/       idempotent seed runner (tracks applied seeds in _seed_history)
  app.ts         middleware stack + router wiring
  server.ts      bootstrap: checks DB connectivity, then listens
```

## Migrations vs. `db.sql`

The migrations are a faithful port of `db.sql`, split by schema area, with two
bugs from the original file fixed:

1. `accounting_periods.period_end` had a typo (`NOT NULLl`) and a missing
   comma before `is_closed` — fixed.
2. `income_line_items` and `expense_line_items` each had an index on
   `account_head_id`, but the column was never defined in the table — added
   as a nullable FK to `account_heads`.

## Auth model

- **Roles**: `director | officer | accountant | teacher | guest` (matches the
  `users.role` check constraint). `director` is treated as a super-role that
  bypasses permission checks.
- **Permissions**: fine-grained codes (`manage_user`, `edit_budget`, etc.)
  assigned per-user via `user_permissions`. Enforced with
  `requirePermission("code")` middleware.
- **Tokens**: short-lived JWT access token (default 15m) + longer-lived
  refresh token (default 30d). Refresh tokens are single-use — each
  `/auth/refresh` call revokes the old session and issues a new one
  (rotation), so a replayed/stolen old refresh token stops working.
- **Password policy**: min 8 chars, needs upper+lower+digit, enforced by zod
  on both user creation and change-password.

## API surface so far

| Method | Path                          | Auth              | Notes |
|--------|-------------------------------|-------------------|-------|
| POST   | `/api/v1/auth/login`          | —                 | rate-limited (10/15min) |
| POST   | `/api/v1/auth/refresh`        | —                 | rotates refresh token |
| POST   | `/api/v1/auth/logout`         | —                 | revokes the session |
| GET    | `/api/v1/auth/me`             | bearer            | |
| POST   | `/api/v1/auth/change-password`| bearer            | revokes all sessions |
| GET    | `/api/v1/users`                | `manage_user`     | paginated, filter by role/search/isActive |
| POST   | `/api/v1/users`                | `manage_user`     | |
| GET    | `/api/v1/users/:id`            | `manage_user`     | |
| PATCH  | `/api/v1/users/:id`            | `manage_user`     | |
| PUT    | `/api/v1/users/:id/permissions`| `manage_user`     | replaces the full set |
| DELETE | `/api/v1/users/:id`            | `manage_user`     | soft-deactivate |
| GET    | `/api/v1/permissions`          | bearer            | reference list |
| GET/POST/PATCH/DELETE | `/api/v1/account-heads`, `/tree`, `/:id` | bearer / `edit_budget` for writes | chart of accounts |
| GET/POST/PATCH/DELETE/close/reopen | `/api/v1/accounting-periods*` | bearer / `edit_budget` for writes | |
| GET/POST/PATCH/DELETE + workflow | `/api/v1/budgets*` | bearer / `edit_budget` / `audit_budget_bills` | see status machine below |
| GET/POST/PATCH/DELETE | `/api/v1/income-groups`, `/income-categories`, `/income-line-items`, `/income-line-items/:id/periods` | bearer / `edit_budget` for writes | |
| GET/POST/PATCH/DELETE | `/api/v1/expense-groups`, `/expense-categories`, `/expense-line-items`, `/expense-line-items/:id/periods` | bearer / `edit_budget` for writes | |
| GET    | `/api/v1/budgets/:id/summary`  | bearer            | income/expense/net totals by period |
| GET    | `/api/v1/budgets/:id/pdf`      | bearer            | Bengali-language PDF report (see below) |

Full request/response shapes: run the server and open `/docs`, or
`npm run openapi:generate` to dump `openapi.json`.

## Budget status workflow

`DRAFT → SUBMITTED → {APPROVED, REJECTED}`, `REJECTED → DRAFT` (revise), and
any non-terminal state → `ARCHIVED`. Submitting/revising/archiving needs
`edit_budget`; approving/rejecting needs `audit_budget_bills`. All
income/expense group/category/line-item/period writes are blocked unless
the owning budget is currently `DRAFT` — enforced by walking the FK chain,
not just checked at the top level.

## PDF reports (`GET /api/v1/budgets/:id/pdf`)

Built by studying all 11 pages of the original scanned ledger (not just the
first couple), and matches its actual structure — which turned out to have
real differences between the summary and detail pages that aren't obvious
from a glance:

1. **Summary pages** (সারাংশ) — category-level rows (the "economic code"
   granularity), grouped under bold major-head sections with continuous
   lettering (ক, খ, গ...):
   - **Expense summary**: one figure per period. The totals aren't a
     separate block — ঘ) মোট ব্যয় (total), ঙ) (-) মোট আয় (income), and
     চ) (+) উদ্বৃত্ত/ঘাটতি (surplus) continue the same lettered sequence as
     rows in the *same table*, ending with সর্বমোট ব্যয় বরাদ্দ, exactly
     like the original.
   - **Income summary**: *two* figures per period — টাকা and
     বিশ্ববিদ্যালয়কে পরিশোধ যোগ্য (the university's cut, computed from
     `university_payable_percent`). This is the opposite of what I
     initially assumed (single-column for income, dual for expense) —
     it's actually the reverse.
   - An optional **পূর্বের জের** (opening balance brought forward) row at
     the top of the income summary, from `budget.details.openingBalance`.
2. **Detailed pages** (বিস্তারিত বিবরণী), after a page break — full
   group → category → line-item breakdown with the মোট টাকা / বরাদ্দ টাকা
   (total/allocated) split per period. Line items show a small annotation
   under their name when the data is present: batch label (e.g. "৯ম
   ব্যাচ"), and count×rate or quantity×unit×rate (e.g. "৫০ × ৳২,০০০"),
   pulled from the same `count`/`rate`/`batchLabel`/`quantity`/`unitLabel`
   fields the API already accepted — they just weren't being rendered
   before.

**Opening balance**: set `budget.details.openingBalance = { approved?,
actual?, revised?, proposed? }` (all numbers, all optional) via
`PATCH /budgets/:id` on a DRAFT budget. Omit entirely to skip the row.

**Letterhead / signature customization**: institute name, university name,
director name/title, and "prepared by" label come from
`budget.details.letterhead` (any subset of fields), falling back to
Shahjalal University / IICT defaults. Example:
```json
{
  "letterhead": { "directorNameEn": "Mohammad Reza Selim" },
  "openingBalance": { "approved": 1299998, "actual": 1299998, "revised": 1299998, "proposed": 1051003 }
}
```

**Known simplification**: the original varies the batch label and
count/rate *per period column* (different student batches are active in
different years), but one HTML table row covers all 4 periods for a line
item. The annotation shows one representative value (the batch label if
consistent across periods, otherwise the first period with count/rate or
quantity/rate data) rather than four separate per-period annotations. Full
per-period annotation would need a taller, more complex row layout — happy
to build that if the compact version isn't enough.

Implementation notes:
- **Puppeteer** renders an HTML template to PDF (`landscape A4`) for
  correct Bengali complex-script shaping (conjuncts, matras) — something
  pdfkit/pdfmake generally get wrong for Indic scripts.
- **Noto Sans Bengali** is installed via `@fontsource/noto-sans-bengali`
  and inlined into the HTML as base64 `@font-face` data — no network call
  at render time.
- Puppeteer downloads its own bundled Chromium on `npm install`. If that's
  blocked in your environment, set `PUPPETEER_EXECUTABLE_PATH` to a
  system Chrome/Chromium instead (see `.env.example`).
- Content-Disposition filenames use RFC 5987 encoding
  (`filename*=UTF-8''...`) with an ASCII-safe fallback, since raw HTTP
  headers can't carry Bengali characters — Node throws `ERR_INVALID_CHAR`
  otherwise. Caught by testing with an actual Bengali-titled budget.
- Verified end-to-end: generated real PDFs against live budget data with
  opening balances, university-payable percentages, batch labels, and
  count/rate figures matching the original document's actual values,
  rasterized them, and visually confirmed the layout against the source
  images page by page.

## Next up

Everything in `db.sql` now has a working API: auth, users/permissions,
account heads, accounting periods, and the full budget/income/expense
workflow with a Bengali PDF export. Natural next steps: audit-log read
endpoints over `user_activities` (the table exists, no API yet), and
tightening the report layout to match the original ledger's "allocated vs
total" sub-columns if that level of fidelity is needed.
