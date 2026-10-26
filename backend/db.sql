
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE permissions (
    id          SMALLINT PRIMARY KEY,
    code        TEXT NOT NULL UNIQUE, 
    label       TEXT NOT NULL,
    description TEXT
);

INSERT INTO permissions (id, code, label, description) VALUES
    (1, 'audit_log',          'Audit Log',            'View the system''s audit trail'),
    (2, 'manage_user',        'Manage Users',          'Create, edit, and remove accounts'),
    (3, 'edit_budget',        'Edit Budget',           'Create and modify budget line items'),
    (4, 'audit_budget_bills', 'Audit Budget & Bills',  'Review and approve budget entries and bills');

CREATE TABLE users (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name          TEXT NOT NULL,
    last_name           TEXT NOT NULL,
    job_title           TEXT NOT NULL,
    email               TEXT NOT NULL,
    phone               TEXT NOT NULL,
    password_hash       TEXT NOT NULL,
    role                Text NOT NULL CHECK (role IN ('director', 'officer','accountant','teacher','guest')),
    profile_photo_url   TEXT,
    signature_url       TEXT,
    is_active           BOOLEAN NOT NULL DEFAULT true,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT users_email_unique UNIQUE (email)

);

CREATE TABLE user_permissions (
    user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    permission_id SMALLINT NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, permission_id)
);

CREATE INDEX user_permissions_permission_id_idx ON user_permissions (permission_id);

CREATE TABLE account_types (
    id     SMALLINT PRIMARY KEY,
    code   TEXT NOT NULL UNIQUE,
    label  TEXT NOT NULL
);

INSERT INTO account_types (id, code, label) VALUES
    (1, 'income',    'Income'),
    (2, 'expense',   'Expense'),
    (3, 'asset',     'Asset'),
    (4, 'liability', 'Liability');
CREATE TABLE account_heads (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code             TEXT,
    name_en          TEXT NOT NULL,
    name_bn          TEXT,
    account_type_id  SMALLINT NOT NULL REFERENCES account_types(id),
    parent_id        UUID REFERENCES account_heads(id) ON DELETE RESTRICT,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT account_heads_not_own_parent CHECK (parent_id IS NULL OR parent_id <> id)
);

CREATE UNIQUE INDEX account_heads_code_unique_idx ON account_heads (code) WHERE code IS NOT NULL;

CREATE INDEX account_heads_parent_id_idx ON account_heads (parent_id);
CREATE INDEX account_heads_account_type_id_idx ON account_heads (account_type_id);

CREATE TRIGGER account_heads_set_updated_at
    BEFORE UPDATE ON account_heads
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();


CREATE OR REPLACE FUNCTION prevent_account_head_cycle()
RETURNS TRIGGER AS $$
DECLARE
    cursor_id UUID;
BEGIN
    IF NEW.parent_id IS NULL THEN
        RETURN NEW;
    END IF;

    cursor_id := NEW.parent_id;
    WHILE cursor_id IS NOT NULL LOOP
        IF cursor_id = NEW.id THEN
            RAISE EXCEPTION
                'Re-parenting account head % under % would create a cycle',
                NEW.id, NEW.parent_id;
        END IF;
        SELECT parent_id INTO cursor_id FROM account_heads WHERE id = cursor_id;
    END LOOP;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER account_heads_prevent_cycle
    BEFORE INSERT OR UPDATE OF parent_id ON account_heads
    FOR EACH ROW
    EXECUTE FUNCTION prevent_account_head_cycle();

CREATE OR REPLACE VIEW account_heads_tree AS
WITH RECURSIVE tree AS (
    SELECT
        id, code, name_en, name_bn, account_type_id, parent_id, sort_order,
        0 AS depth,
        name_en::TEXT AS path
    FROM account_heads
    WHERE parent_id IS NULL AND is_active

    UNION ALL

    SELECT
        h.id, h.code, h.name_en, h.name_bn, h.account_type_id, h.parent_id, h.sort_order,
        t.depth + 1,
        t.path || ' / ' || h.name_en
    FROM account_heads h
    JOIN tree t ON h.parent_id = t.id
    WHERE h.is_active
)
SELECT * FROM tree ORDER BY path;



 
CREATE TABLE accounting_periods (
    period_id     INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    year_name     TEXT NOT NULL,       
    period_start  DATE NOT NULL,
    period_end    DATE NOT NULLl
    is_closed     BOOLEAN NOT NULL DEFAULT false,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT accounting_periods_year_name_unique UNIQUE (year_name),
    CONSTRAINT accounting_periods_valid_range
        CHECK (period_end > period_start),
    CONSTRAINT accounting_periods_no_overlap
        EXCLUDE USING gist (daterange(period_start, period_end, '[]') WITH &&)
);
CREATE INDEX accounting_periods_is_closed_idx ON accounting_periods (is_closed);



-- V4__create_budgets_schema.sql

CREATE TYPE budget_status AS ENUM (
    'DRAFT',
    'SUBMITTED',
    'APPROVED',
    'REJECTED',
    'ARCHIVED'
);

CREATE TABLE budgets (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    title           TEXT NOT NULL,
    title_bn        TEXT,
    financial_year  TEXT NOT NULL,

    status          budget_status NOT NULL DEFAULT 'DRAFT',

    details         JSONB NOT NULL DEFAULT '{}'::jsonb,

    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at      TIMESTAMPTZ,

    created_by      UUID NOT NULL REFERENCES users(id),
    updated_by      UUID NOT NULL REFERENCES users(id),
    deleted_by      UUID REFERENCES users(id),

    approved_at     TIMESTAMPTZ,
    approved_by     UUID REFERENCES users(id),

    CONSTRAINT budgets_deleted_consistency
        CHECK ((deleted_at IS NULL) = (deleted_by IS NULL)),

    CONSTRAINT budgets_approved_consistency
        CHECK ((approved_at IS NULL) = (approved_by IS NULL))
);

CREATE INDEX budgets_status_idx ON budgets (status);
CREATE INDEX budgets_financial_year_idx ON budgets (financial_year);
CREATE INDEX budgets_created_by_idx ON budgets (created_by);
CREATE INDEX budgets_deleted_at_idx ON budgets (deleted_at) WHERE deleted_at IS NOT NULL;

CREATE UNIQUE INDEX budgets_title_year_unique_idx
    ON budgets (title, financial_year)
    WHERE deleted_at IS NULL;

CREATE TRIGGER budgets_set_updated_at
    BEFORE UPDATE ON budgets
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();







CREATE TYPE budget_period_key AS ENUM ('approved', 'actual', 'revised', 'proposed');



CREATE TABLE income_groups (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    budget_id   UUID NOT NULL REFERENCES budgets(id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    name_bn     TEXT,
    sort_order  INTEGER NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX income_groups_budget_id_idx ON income_groups (budget_id);

CREATE TRIGGER income_groups_set_updated_at
    BEFORE UPDATE ON income_groups
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE TABLE income_categories (
    id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id                 UUID NOT NULL REFERENCES income_groups(id) ON DELETE CASCADE,
    code                     TEXT,
    name                     TEXT NOT NULL,
    name_bn                  TEXT,
    show_university_payable  BOOLEAN NOT NULL DEFAULT true,
    sort_order               INTEGER NOT NULL DEFAULT 0,
    created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX income_categories_group_id_idx ON income_categories (group_id);

CREATE TRIGGER income_categories_set_updated_at
    BEFORE UPDATE ON income_categories
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE TABLE income_line_items (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id      UUID NOT NULL REFERENCES income_categories(id) ON DELETE CASCADE,
    name             TEXT NOT NULL,
    name_bn          TEXT,
    sort_order       INTEGER NOT NULL DEFAULT 0,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX income_line_items_category_id_idx ON income_line_items (category_id);
CREATE INDEX income_line_items_account_head_id_idx ON income_line_items (account_head_id);

CREATE TRIGGER income_line_items_set_updated_at
    BEFORE UPDATE ON income_line_items
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE TABLE income_line_item_periods (
    id                           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    line_item_id                 UUID NOT NULL REFERENCES income_line_items(id) ON DELETE CASCADE,
    period_key                   budget_period_key NOT NULL,
    batch_label                  TEXT,
    count                INTEGER,
    rate                NUMERIC(14, 2),
    amount                       NUMERIC(14, 2) NOT NULL DEFAULT 0,
    university_payable_percent   NUMERIC(5, 2),
    CONSTRAINT income_line_item_periods_unique UNIQUE (line_item_id, period_key),
    CONSTRAINT income_line_item_periods_pct_range
        CHECK (university_payable_percent IS NULL
            OR university_payable_percent BETWEEN 0 AND 100)
);

CREATE INDEX income_line_item_periods_line_item_id_idx ON income_line_item_periods (line_item_id);



-- V6__create_expense_budget_schema.sql

-- Matches the frontend's FundingSource union type exactly ("Own Fund" |
-- "Central Revenue Fund") so the API layer can pass the value straight
-- through without a translation step.
CREATE TYPE expense_funding_source AS ENUM ('Own Fund', 'Central Revenue Fund');

CREATE TABLE expense_groups (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    budget_id   UUID NOT NULL REFERENCES budgets(id) ON DELETE CASCADE,
    code        TEXT,
    name        TEXT NOT NULL,
    name_bn     TEXT,
    sort_order  INTEGER NOT NULL DEFAULT 0,

    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX expense_groups_budget_id_idx ON expense_groups (budget_id);
CREATE TRIGGER expense_groups_set_updated_at
    BEFORE UPDATE ON expense_groups
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();
CREATE TABLE expense_categories (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id    UUID NOT NULL REFERENCES expense_groups(id) ON DELETE CASCADE,
    code        TEXT,
    name        TEXT NOT NULL,
    name_bn     TEXT,
    sort_order  INTEGER NOT NULL DEFAULT 0,

    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX expense_categories_group_id_idx ON expense_categories (group_id);

CREATE TRIGGER expense_categories_set_updated_at
    BEFORE UPDATE ON expense_categories
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE TABLE expense_line_items (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id      UUID NOT NULL REFERENCES expense_categories(id) ON DELETE CASCADE,
    name             TEXT NOT NULL,
    name_bn          TEXT,
    funding_source   expense_funding_source NOT NULL DEFAULT 'Own Fund',
    sort_order       INTEGER NOT NULL DEFAULT 0,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX expense_line_items_category_id_idx ON expense_line_items (category_id);
CREATE INDEX expense_line_items_account_head_id_idx ON expense_line_items (account_head_id);
CREATE INDEX expense_line_items_funding_source_idx ON expense_line_items (funding_source);

CREATE TRIGGER expense_line_items_set_updated_at
    BEFORE UPDATE ON expense_line_items
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE TABLE expense_line_item_periods (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    line_item_id   UUID NOT NULL REFERENCES expense_line_items(id) ON DELETE CASCADE,
    period_key     budget_period_key NOT NULL,

    batch_label    TEXT,
    quantity       NUMERIC(10, 2),
    unit_label     TEXT,
    rate           NUMERIC(14, 2),
    amount         NUMERIC(14, 2) NOT NULL DEFAULT 0,

    CONSTRAINT expense_line_item_periods_unique UNIQUE (line_item_id, period_key)
);

CREATE INDEX expense_line_item_periods_line_item_id_idx ON expense_line_item_periods (line_item_id);


-- V8__create_user_activities_schema.sql

CREATE TABLE user_activities (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    action      TEXT NOT NULL,   -- e.g. 'Signed in', 'Edited budget line', 'Changed password', 'Approved bill'
    detail      TEXT,            -- e.g. 'Chrome on Windows', 'Income → Registration Fee', 'Bill #IICT-2026-014'

    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX user_activities_user_id_idx ON user_activities (user_id);
CREATE INDEX user_activities_created_at_idx ON user_activities (created_at DESC);



-- V9__create_user_sessions_schema.sql
 
CREATE TABLE user_sessions (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id              UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 
    refresh_token_hash   TEXT NOT NULL UNIQUE,   -- hash only, never the raw token
 
    device_label         TEXT,   -- e.g. 'Chrome on Windows'
    ip_address           INET,
    user_agent           TEXT,
 
    created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
    last_active_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at           TIMESTAMPTZ NOT NULL,
    revoked_at           TIMESTAMPTZ   -- set on explicit logout / "sign out this device"
);
 
CREATE INDEX user_sessions_user_id_idx ON user_sessions (user_id);
CREATE INDEX user_sessions_expires_at_idx ON user_sessions (expires_at);
 
-- Fast "list this user's active sessions" (e.g. a "Devices" settings screen).
CREATE INDEX user_sessions_active_idx ON user_sessions (user_id) WHERE revoked_at IS NULL;
 