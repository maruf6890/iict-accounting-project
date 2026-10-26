import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("account_types", {
    id: { type: "smallint", primaryKey: true },
    code: { type: "text", notNull: true, unique: true },
    label: { type: "text", notNull: true },
  });

  pgm.sql(`
    INSERT INTO account_types (id, code, label) VALUES
      (1, 'income',    'Income'),
      (2, 'expense',   'Expense'),
      (3, 'asset',     'Asset'),
      (4, 'liability', 'Liability');
  `);

  pgm.createTable("account_heads", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    code: { type: "text" },
    name_en: { type: "text", notNull: true },
    name_bn: { type: "text" },
    account_type_id: { type: "smallint", notNull: true, references: "account_types" },
    parent_id: { type: "uuid", references: "account_heads", onDelete: "RESTRICT" },
    is_active: { type: "boolean", notNull: true, default: true },
    sort_order: { type: "integer", notNull: true, default: 0 },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
    updated_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });

  pgm.addConstraint(
    "account_heads",
    "account_heads_not_own_parent",
    "CHECK (parent_id IS NULL OR parent_id <> id)",
  );

  pgm.createIndex("account_heads", "code", {
    name: "account_heads_code_unique_idx",
    unique: true,
    where: "code IS NOT NULL",
  });
  pgm.createIndex("account_heads", "parent_id", { name: "account_heads_parent_id_idx" });
  pgm.createIndex("account_heads", "account_type_id", {
    name: "account_heads_account_type_id_idx",
  });

  pgm.createTrigger("account_heads", "account_heads_set_updated_at", {
    when: "BEFORE",
    operation: "UPDATE",
    level: "ROW",
    function: "set_updated_at",
  });

  pgm.sql(`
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
  `);

  pgm.createTrigger("account_heads", "account_heads_prevent_cycle", {
    when: "BEFORE",
    operation: ["INSERT", "UPDATE OF parent_id"],
    level: "ROW",
    function: "prevent_account_head_cycle",
  });

  pgm.sql(`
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
  `);
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.sql(`DROP VIEW IF EXISTS account_heads_tree;`);
  pgm.sql(`DROP FUNCTION IF EXISTS prevent_account_head_cycle() CASCADE;`);
  pgm.dropTable("account_heads");
  pgm.dropTable("account_types");
}
