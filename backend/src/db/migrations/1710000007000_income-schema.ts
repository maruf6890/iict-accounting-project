import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createType("budget_period_key", ["approved", "actual", "revised", "proposed"]);

  pgm.createTable("income_groups", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    budget_id: { type: "uuid", notNull: true, references: "budgets", onDelete: "CASCADE" },
    name: { type: "text", notNull: true },
    name_bn: { type: "text" },
    sort_order: { type: "integer", notNull: true, default: 0 },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
    updated_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });
  pgm.createIndex("income_groups", "budget_id", { name: "income_groups_budget_id_idx" });
  pgm.createTrigger("income_groups", "income_groups_set_updated_at", {
    when: "BEFORE",
    operation: "UPDATE",
    level: "ROW",
    function: "set_updated_at",
  });

  pgm.createTable("income_categories", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    group_id: { type: "uuid", notNull: true, references: "income_groups", onDelete: "CASCADE" },
    code: { type: "text" },
    name: { type: "text", notNull: true },
    name_bn: { type: "text" },
    show_university_payable: { type: "boolean", notNull: true, default: true },
    sort_order: { type: "integer", notNull: true, default: 0 },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
    updated_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });
  pgm.createIndex("income_categories", "group_id", { name: "income_categories_group_id_idx" });
  pgm.createTrigger("income_categories", "income_categories_set_updated_at", {
    when: "BEFORE",
    operation: "UPDATE",
    level: "ROW",
    function: "set_updated_at",
  });

  // NOTE: the source spec referenced account_head_id in an index but never
  // defined the column. Added here as a nullable FK to account_heads.
  pgm.createTable("income_line_items", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    category_id: { type: "uuid", notNull: true, references: "income_categories", onDelete: "CASCADE" },
    account_head_id: { type: "uuid", references: "account_heads" },
    name: { type: "text", notNull: true },
    name_bn: { type: "text" },
    sort_order: { type: "integer", notNull: true, default: 0 },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
    updated_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });
  pgm.createIndex("income_line_items", "category_id", { name: "income_line_items_category_id_idx" });
  pgm.createIndex("income_line_items", "account_head_id", {
    name: "income_line_items_account_head_id_idx",
  });
  pgm.createTrigger("income_line_items", "income_line_items_set_updated_at", {
    when: "BEFORE",
    operation: "UPDATE",
    level: "ROW",
    function: "set_updated_at",
  });

  pgm.createTable("income_line_item_periods", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    line_item_id: {
      type: "uuid",
      notNull: true,
      references: "income_line_items",
      onDelete: "CASCADE",
    },
    period_key: { type: "budget_period_key", notNull: true },
    batch_label: { type: "text" },
    count: { type: "integer" },
    rate: { type: "numeric(14,2)" },
    amount: { type: "numeric(14,2)", notNull: true, default: 0 },
    university_payable_percent: { type: "numeric(5,2)" },
  });

  pgm.addConstraint(
    "income_line_item_periods",
    "income_line_item_periods_unique",
    "UNIQUE (line_item_id, period_key)",
  );
  pgm.addConstraint(
    "income_line_item_periods",
    "income_line_item_periods_pct_range",
    "CHECK (university_payable_percent IS NULL OR university_payable_percent BETWEEN 0 AND 100)",
  );
  pgm.createIndex("income_line_item_periods", "line_item_id", {
    name: "income_line_item_periods_line_item_id_idx",
  });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("income_line_item_periods");
  pgm.dropTable("income_line_items");
  pgm.dropTable("income_categories");
  pgm.dropTable("income_groups");
  pgm.dropType("budget_period_key");
}
