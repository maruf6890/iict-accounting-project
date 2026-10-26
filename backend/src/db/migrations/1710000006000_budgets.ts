import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createType("budget_status", ["DRAFT", "SUBMITTED", "APPROVED", "REJECTED", "ARCHIVED"]);

  pgm.createTable("budgets", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    title: { type: "text", notNull: true },
    title_bn: { type: "text" },
    financial_year: { type: "text", notNull: true },
    status: { type: "budget_status", notNull: true, default: "DRAFT" },
    details: { type: "jsonb", notNull: true, default: pgm.func("'{}'::jsonb") },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
    updated_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
    deleted_at: { type: "timestamptz" },
    created_by: { type: "uuid", notNull: true, references: "users" },
    updated_by: { type: "uuid", notNull: true, references: "users" },
    deleted_by: { type: "uuid", references: "users" },
    approved_at: { type: "timestamptz" },
    approved_by: { type: "uuid", references: "users" },
  });

  pgm.addConstraint(
    "budgets",
    "budgets_deleted_consistency",
    "CHECK ((deleted_at IS NULL) = (deleted_by IS NULL))",
  );
  pgm.addConstraint(
    "budgets",
    "budgets_approved_consistency",
    "CHECK ((approved_at IS NULL) = (approved_by IS NULL))",
  );

  pgm.createIndex("budgets", "status", { name: "budgets_status_idx" });
  pgm.createIndex("budgets", "financial_year", { name: "budgets_financial_year_idx" });
  pgm.createIndex("budgets", "created_by", { name: "budgets_created_by_idx" });
  pgm.createIndex("budgets", "deleted_at", {
    name: "budgets_deleted_at_idx",
    where: "deleted_at IS NOT NULL",
  });
  pgm.createIndex("budgets", ["title", "financial_year"], {
    name: "budgets_title_year_unique_idx",
    unique: true,
    where: "deleted_at IS NULL",
  });

  pgm.createTrigger("budgets", "budgets_set_updated_at", {
    when: "BEFORE",
    operation: "UPDATE",
    level: "ROW",
    function: "set_updated_at",
  });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("budgets");
  pgm.dropType("budget_status");
}
