import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

// Bank › Branch › Bank account. Every bank account belongs to a fund and is
// mapped to one account head (a leaf, not a group) inside that same fund.
export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("banks", {
    id: { type: "smallserial", primaryKey: true },
    code: { type: "text", notNull: true, unique: true },
    name: { type: "text", notNull: true },
    is_active: { type: "boolean", notNull: true, default: true },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
    updated_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });

  pgm.createTable("bank_branches", {
    id: { type: "serial", primaryKey: true },
    bank_id: { type: "smallint", notNull: true, references: "banks", onDelete: "RESTRICT" },
    name: { type: "text", notNull: true },
    address: { type: "text" },
    contact: { type: "text" },
    email: { type: "text" },
    is_active: { type: "boolean", notNull: true, default: true },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
    updated_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });
  pgm.addConstraint("bank_branches", "bank_branches_bank_name_unique", "UNIQUE (bank_id, name)");

  pgm.createTable("bank_accounts", {
    id: { type: "serial", primaryKey: true },
    branch_id: { type: "integer", notNull: true, references: "bank_branches", onDelete: "RESTRICT" },
    fund_id: { type: "smallint", notNull: true, references: "funds", onDelete: "RESTRICT" },
    account_head_id: { type: "uuid", notNull: true, references: "account_heads", onDelete: "RESTRICT" },
    account_name: { type: "text", notNull: true },
    account_number: { type: "text", notNull: true },
    description: { type: "text" },
    is_active: { type: "boolean", notNull: true, default: true },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
    updated_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });
  pgm.addConstraint(
    "bank_accounts",
    "bank_accounts_branch_number_unique",
    "UNIQUE (branch_id, account_number)",
  );
  pgm.createIndex("bank_accounts", "fund_id", { name: "bank_accounts_fund_id_idx" });
  pgm.createIndex("bank_accounts", "account_head_id", { name: "bank_accounts_account_head_id_idx" });

  for (const table of ["banks", "bank_branches", "bank_accounts"]) {
    pgm.createTrigger(table, `${table}_set_updated_at`, {
      when: "BEFORE",
      operation: "UPDATE",
      level: "ROW",
      function: "set_updated_at",
    });
  }

  pgm.sql(`
    CREATE OR REPLACE FUNCTION check_bank_account_head()
    RETURNS TRIGGER AS $$
    DECLARE
        head_fund_id  SMALLINT;
        head_is_group BOOLEAN;
    BEGIN
        SELECT fund_id, is_group INTO head_fund_id, head_is_group
        FROM account_heads WHERE id = NEW.account_head_id;

        IF head_fund_id IS DISTINCT FROM NEW.fund_id THEN
            RAISE EXCEPTION 'A bank account''s account head must belong to the same fund';
        END IF;
        IF head_is_group THEN
            RAISE EXCEPTION 'A bank account must map to an account head, not a group';
        END IF;

        RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `);

  pgm.createTrigger("bank_accounts", "bank_accounts_check_head", {
    when: "BEFORE",
    operation: ["INSERT", "UPDATE OF fund_id, account_head_id"],
    level: "ROW",
    function: "check_bank_account_head",
  });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("bank_accounts");
  pgm.sql(`DROP FUNCTION IF EXISTS check_bank_account_head();`);
  pgm.dropTable("bank_branches");
  pgm.dropTable("banks");
}
