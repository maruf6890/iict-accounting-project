import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

// Budget categories (the economic-code heads of the budget, e.g. 101 or 3221101)
// point at the chart of accounts, so their code always comes from the account
// head. Line items already have a nullable account_head_id column; it is used
// for sub-heads such as 3258109.1. ON DELETE SET NULL keeps the budget's own
// copy of the code if a head is ever removed.
export async function up(pgm: MigrationBuilder): Promise<void> {
  for (const table of ["income_categories", "expense_categories"]) {
    pgm.addColumn(table, {
      account_head_id: { type: "uuid", references: "account_heads", onDelete: "SET NULL" },
    });
    pgm.createIndex(table, "account_head_id", { name: `${table}_account_head_id_idx` });
  }
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  for (const table of ["income_categories", "expense_categories"]) {
    pgm.dropIndex(table, "account_head_id", { name: `${table}_account_head_id_idx` });
    pgm.dropColumn(table, "account_head_id");
  }
}
