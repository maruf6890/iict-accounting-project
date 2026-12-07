# Database ER diagram

Generated from `backend/src/db/migrations` (PostgreSQL, node-pg-migrate). `?` in a comment marks a nullable column.

![Database ER diagram](database-er-diagram.png)

Dark version: [database-er-diagram-dark.png](database-er-diagram-dark.png)

```mermaid
erDiagram
    %% Users & access
    permissions {
        smallint id PK
        text code UK
        text label
        text description "?"
    }
    users {
        uuid id PK
        text first_name
        text last_name
        text job_title
        text email UK "unique on lower(email)"
        text phone
        text password_hash
        text role "director|officer|accountant|teacher|guest"
        text profile_photo_url "?"
        text signature_url "?"
        boolean is_active
        timestamptz sessions_revoked_at "?"
        timestamptz created_at
        timestamptz updated_at
    }
    user_permissions {
        uuid user_id PK, FK
        smallint permission_id PK, FK
    }
    user_activities {
        uuid id PK
        uuid user_id FK
        text action
        text detail "?"
        timestamptz created_at
    }
    user_sessions {
        uuid id PK
        uuid user_id FK
        text refresh_token_hash UK
        text device_label "?"
        inet ip_address "?"
        text user_agent "?"
        timestamptz created_at
        timestamptz last_active_at
        timestamptz expires_at
        timestamptz revoked_at "?"
    }
    api_keys {
        uuid id PK
        text name
        text key_prefix
        text key_hash UK
        boolean is_active
        uuid created_by FK "?"
        timestamptz last_used_at "?"
        timestamptz revoked_at "?"
        timestamptz created_at
    }

    %% Chart of accounts
    account_types {
        smallint id PK
        text code UK
        text label
    }
    funds {
        smallserial id PK
        text code UK
        text name_en
        text name_bn "?"
        text description "?"
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    account_heads {
        uuid id PK
        smallint fund_id FK
        uuid parent_id FK "?"
        smallint account_type_id FK
        text code UK "? unique per fund"
        text name_en
        text name_bn "?"
        boolean is_group
        boolean is_active
        integer sort_order
        timestamptz created_at
        timestamptz updated_at
    }

    %% Banking
    banks {
        smallserial id PK
        text code UK
        text name
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    bank_branches {
        serial id PK
        smallint bank_id FK
        text name "unique per bank"
        text address "?"
        text contact "?"
        text email "?"
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    bank_accounts {
        serial id PK
        integer branch_id FK
        smallint fund_id FK
        uuid account_head_id FK
        text account_name
        text account_number "unique per branch"
        text description "?"
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    %% Accounting periods (no foreign keys)
    accounting_periods {
        integer period_id PK
        text year_name UK
        date period_start
        date period_end
        boolean is_closed
        timestamptz created_at
    }

    %% Budget
    budgets {
        uuid id PK
        uuid created_by FK
        uuid updated_by FK
        uuid approved_by FK "?"
        uuid deleted_by FK "?"
        text title
        text title_bn "?"
        text financial_year
        budget_status status "DRAFT|SUBMITTED|APPROVED|REJECTED|ARCHIVED"
        jsonb details
        timestamptz approved_at "?"
        timestamptz deleted_at "?"
        timestamptz created_at
        timestamptz updated_at
    }
    income_groups {
        uuid id PK
        uuid budget_id FK
        text code "?"
        text name
        text name_bn "?"
        integer sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    income_categories {
        uuid id PK
        uuid group_id FK
        uuid account_head_id FK "?"
        text code "?"
        text name
        text name_bn "?"
        boolean show_university_payable
        jsonb detail_labels "?"
        integer sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    income_line_items {
        uuid id PK
        uuid category_id FK
        uuid account_head_id FK "?"
        text code "?"
        text name
        text name_bn "?"
        integer sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    income_line_item_periods {
        uuid id PK
        uuid line_item_id FK "unique with period_key"
        budget_period_key period_key "approved|actual|revised|proposed"
        text batch_label "?"
        integer count "?"
        numeric rate "? (14,2)"
        numeric amount "(14,2)"
        numeric allocated_amount "? (14,2)"
        numeric university_payable_percent "? 0-100"
    }
    expense_groups {
        uuid id PK
        uuid budget_id FK
        text code "?"
        text name
        text name_bn "?"
        integer sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    expense_categories {
        uuid id PK
        uuid group_id FK
        uuid account_head_id FK "?"
        text code "?"
        text name
        text name_bn "?"
        jsonb detail_labels "?"
        text remarks "?"
        integer sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    expense_line_items {
        uuid id PK
        uuid category_id FK
        uuid account_head_id FK "?"
        text code "?"
        text name
        text name_bn "?"
        expense_funding_source funding_source "Own Fund|Central Revenue Fund"
        text remarks "?"
        integer sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    expense_line_item_periods {
        uuid id PK
        uuid line_item_id FK "unique with period_key"
        budget_period_key period_key
        text batch_label "?"
        numeric quantity "? (10,2)"
        text unit_label "?"
        numeric rate "? (14,2)"
        numeric amount "(14,2)"
        numeric allocated_amount "? (14,2)"
    }

    users ||--o{ user_permissions : "holds"
    permissions ||--o{ user_permissions : "granted via"
    users ||--o{ user_activities : "performs"
    users ||--o{ user_sessions : "signs in"
    users |o--o{ api_keys : "creates"

    funds ||--o{ account_heads : "owns"
    account_types ||--o{ account_heads : "classifies"
    account_heads |o--o{ account_heads : "parent group of"

    banks ||--o{ bank_branches : "has"
    bank_branches ||--o{ bank_accounts : "holds"
    funds ||--o{ bank_accounts : "owns"
    account_heads ||--o{ bank_accounts : "maps"

    users ||--o{ budgets : "created/updated/approved/deleted by"
    budgets ||--o{ income_groups : "has"
    income_groups ||--o{ income_categories : "has"
    income_categories ||--o{ income_line_items : "has"
    income_line_items ||--o{ income_line_item_periods : "figures per period"
    budgets ||--o{ expense_groups : "has"
    expense_groups ||--o{ expense_categories : "has"
    expense_categories ||--o{ expense_line_items : "has"
    expense_line_items ||--o{ expense_line_item_periods : "figures per period"

    account_heads |o--o{ income_categories : "economic code"
    account_heads |o--o{ income_line_items : "sub-head"
    account_heads |o--o{ expense_categories : "economic code"
    account_heads |o--o{ expense_line_items : "sub-head"
```

## Rules not visible in the diagram

- `account_heads`: `(fund_id, code)` is unique; a parent must be a group (`is_group`) in the same fund, and re-parenting cannot create a cycle (both enforced by triggers). The `account_heads_tree` view walks the active tree recursively.
- `bank_accounts`: the mapped account head must be a leaf in the same fund (trigger).
- `accounting_periods`: `period_end > period_start`, and periods cannot overlap (GiST exclusion).
- `budgets`: soft-deleted; `deleted_at`/`deleted_by` and `approved_at`/`approved_by` are set together; `(title, financial_year)` is unique among non-deleted budgets. Deleting a budget cascades through groups, categories, line items and period figures.
- `*_line_item_periods`: at most one row per `(line_item_id, period_key)`.
- Every table with `updated_at` has a `set_updated_at()` trigger.
