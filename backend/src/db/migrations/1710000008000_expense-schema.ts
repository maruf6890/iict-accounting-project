import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createType("expense_funding_source", ["Own Fund", "Central Revenue Fund"]);

  pgm.createTable("expense_groups", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    budget_id: { type: "uuid", notNull: true, references: "budgets", onDelete: "CASCADE" },
    code: { type: "text" },
    name: { type: "text", notNull: true },
    name_bn: { type: "text" },
    sort_order: { type: "integer", notNull: true, default: 0 },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
    updated_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });
  pgm.createIndex("expense_groups", "budget_id", { name: "expense_groups_budget_id_idx" });
  pgm.createTrigger("expense_groups", "expense_groups_set_updated_at", {
    when: "BEFORE",
    operation: "UPDATE",
    level: "ROW",
    function: "set_updated_at",
  });

  pgm.createTable("expense_categories", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    group_id: { type: "uuid", notNull: true, references: "expense_groups", onDelete: "CASCADE" },
    code: { type: "text" },
    name: { type: "text", notNull: true },
    name_bn: { type: "text" },
    sort_order: { type: "integer", notNull: true, default: 0 },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
    updated_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });
  pgm.createIndex("expense_categories", "group_id", { name: "expense_categories_group_id_idx" });
  pgm.createTrigger("expense_categories", "expense_categories_set_updated_at", {
    when: "BEFORE",
    operation: "UPDATE",
    level: "ROW",
    function: "set_updated_at",
  });

  // NOTE: same missing-column bug as income_line_items, fixed identically.
  pgm.createTable("expense_line_items", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    category_id: {
      type: "uuid",
      notNull: true,
      references: "expense_categories",
      onDelete: "CASCADE",
    },
    account_head_id: { type: "uuid", references: "account_heads" },
    name: { type: "text", notNull: true },
    name_bn: { type: "text" },
    funding_source: { type: "expense_funding_source", notNull: true, default: "Own Fund" },
    sort_order: { type: "integer", notNull: true, default: 0 },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
    updated_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });
  pgm.createIndex("expense_line_items", "category_id", {
    name: "expense_line_items_category_id_idx",
  });
  pgm.createIndex("expense_line_items", "account_head_id", {
    name: "expense_line_items_account_head_id_idx",
  });
  pgm.createIndex("expense_line_items", "funding_source", {
    name: "expense_line_items_funding_source_idx",
  });
  pgm.createTrigger("expense_line_items", "expense_line_items_set_updated_at", {
    when: "BEFORE",
    operation: "UPDATE",
    level: "ROW",
    function: "set_updated_at",
  });

  pgm.createTable("expense_line_item_periods", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    line_item_id: {
      type: "uuid",
      notNull: true,
      references: "expense_line_items",
      onDelete: "CASCADE",
    },
    period_key: { type: "budget_period_key", notNull: true },
    batch_label: { type: "text" },
    quantity: { type: "numeric(10,2)" },
    unit_label: { type: "text" },
    rate: { type: "numeric(14,2)" },
    amount: { type: "numeric(14,2)", notNull: true, default: 0 },
  });

  pgm.addConstraint(
    "expense_line_item_periods",
    "expense_line_item_periods_unique",
    "UNIQUE (line_item_id, period_key)",
  );
  pgm.createIndex("expense_line_item_periods", "line_item_id", {
    name: "expense_line_item_periods_line_item_id_idx",
  });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("expense_line_item_periods");
  pgm.dropTable("expense_line_items");
  pgm.dropTable("expense_categories");
  pgm.dropTable("expense_groups");
  pgm.dropType("expense_funding_source");
}
