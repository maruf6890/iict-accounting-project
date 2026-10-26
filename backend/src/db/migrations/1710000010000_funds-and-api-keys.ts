import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

// Fund Control > Group > Account Head.
// Each fund owns its own tree in account_heads: groups are rows with
// is_group = true, heads are the leaves underneath them. Codes are unique per
// fund, so external systems address a head as (fund code, head code).
// api_keys lets other systems read this data without a user login.
export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("funds", {
    id: { type: "smallserial", primaryKey: true },
    code: { type: "text", notNull: true, unique: true },
    name_en: { type: "text", notNull: true },
    name_bn: { type: "text" },
    description: { type: "text" },
    is_active: { type: "boolean", notNull: true, default: true },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
    updated_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });

  pgm.createTrigger("funds", "funds_set_updated_at", {
    when: "BEFORE",
    operation: "UPDATE",
    level: "ROW",
    function: "set_updated_at",
  });

  pgm.addColumns("account_heads", {
    fund_id: { type: "smallint", references: "funds", onDelete: "RESTRICT" },
    is_group: { type: "boolean", notNull: true, default: false },
  });

  // Any heads created before funds existed go into a placeholder fund so
  // fund_id can be made mandatory.
  pgm.sql(`
    INSERT INTO funds (code, name_en, description)
    SELECT 'UNASSIGNED', 'Unassigned', 'Account heads created before funds existed'
    WHERE EXISTS (SELECT 1 FROM account_heads);

    UPDATE account_heads
    SET fund_id = (SELECT id FROM funds WHERE code = 'UNASSIGNED')
    WHERE fund_id IS NULL;

    UPDATE account_heads ah
    SET is_group = true
    WHERE EXISTS (SELECT 1 FROM account_heads c WHERE c.parent_id = ah.id);
  `);

  pgm.alterColumn("account_heads", "fund_id", { notNull: true });

  pgm.dropIndex("account_heads", "code", { name: "account_heads_code_unique_idx" });
  pgm.createIndex("account_heads", ["fund_id", "code"], {
    name: "account_heads_fund_code_unique_idx",
    unique: true,
    where: "code IS NOT NULL",
  });
  pgm.createIndex("account_heads", "fund_id", { name: "account_heads_fund_id_idx" });
  pgm.createIndex("account_heads", "updated_at", { name: "account_heads_updated_at_idx" });

  // A child must sit under a group of the same fund.
  pgm.sql(`
    CREATE OR REPLACE FUNCTION check_account_head_parent()
    RETURNS TRIGGER AS $$
    DECLARE
        parent_fund_id  SMALLINT;
        parent_is_group BOOLEAN;
    BEGIN
        IF NEW.parent_id IS NULL THEN
            RETURN NEW;
        END IF;

        SELECT fund_id, is_group INTO parent_fund_id, parent_is_group
        FROM account_heads WHERE id = NEW.parent_id;

        IF parent_fund_id IS DISTINCT FROM NEW.fund_id THEN
            RAISE EXCEPTION 'An account head must belong to the same fund as its parent group';
        END IF;
        IF NOT parent_is_group THEN
            RAISE EXCEPTION 'Account heads can only be placed under a group';
        END IF;

        RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `);

  pgm.createTrigger("account_heads", "account_heads_check_parent", {
    when: "BEFORE",
    operation: ["INSERT", "UPDATE OF parent_id, fund_id"],
    level: "ROW",
    function: "check_account_head_parent",
  });

  // The tree view gains the fund and group flag.
  pgm.sql(`
    DROP VIEW IF EXISTS account_heads_tree;
    CREATE VIEW account_heads_tree AS
    WITH RECURSIVE tree AS (
        SELECT
            id, fund_id, code, name_en, name_bn, account_type_id, parent_id, is_group, sort_order,
            0 AS depth,
            name_en::TEXT AS path
        FROM account_heads
        WHERE parent_id IS NULL AND is_active

        UNION ALL

        SELECT
            h.id, h.fund_id, h.code, h.name_en, h.name_bn, h.account_type_id, h.parent_id,
            h.is_group, h.sort_order,
            t.depth + 1,
            t.path || ' / ' || h.name_en
        FROM account_heads h
        JOIN tree t ON h.parent_id = t.id
        WHERE h.is_active
    )
    SELECT * FROM tree ORDER BY path;
  `);

  pgm.createTable("api_keys", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    name: { type: "text", notNull: true },
    key_prefix: { type: "text", notNull: true },
    key_hash: { type: "text", notNull: true, unique: true },
    is_active: { type: "boolean", notNull: true, default: true },
    created_by: { type: "uuid", references: "users", onDelete: "SET NULL" },
    last_used_at: { type: "timestamptz" },
    revoked_at: { type: "timestamptz" },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("api_keys");

  pgm.sql(`
    DROP VIEW IF EXISTS account_heads_tree;
    CREATE VIEW account_heads_tree AS
    WITH RECURSIVE tree AS (
        SELECT id, code, name_en, name_bn, account_type_id, parent_id, sort_order,
               0 AS depth, name_en::TEXT AS path
        FROM account_heads
        WHERE parent_id IS NULL AND is_active
        UNION ALL
        SELECT h.id, h.code, h.name_en, h.name_bn, h.account_type_id, h.parent_id, h.sort_order,
               t.depth + 1, t.path || ' / ' || h.name_en
        FROM account_heads h
        JOIN tree t ON h.parent_id = t.id
        WHERE h.is_active
    )
    SELECT * FROM tree ORDER BY path;
  `);

  pgm.dropTrigger("account_heads", "account_heads_check_parent");
  pgm.sql(`DROP FUNCTION IF EXISTS check_account_head_parent();`);
  pgm.dropIndex("account_heads", "updated_at", { name: "account_heads_updated_at_idx" });
  pgm.dropIndex("account_heads", "fund_id", { name: "account_heads_fund_id_idx" });
  pgm.dropIndex("account_heads", ["fund_id", "code"], { name: "account_heads_fund_code_unique_idx" });
  pgm.createIndex("account_heads", "code", {
    name: "account_heads_code_unique_idx",
    unique: true,
    where: "code IS NOT NULL",
  });
  pgm.dropColumns("account_heads", ["fund_id", "is_group"]);
  pgm.dropTable("funds");
}
