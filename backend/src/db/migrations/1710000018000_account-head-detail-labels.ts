import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

// Default column headings for a head's detailed budget page (e.g. rent uses
// "মাস / মাসিক ভাড়ার পরিমাণ"). Picking the head in a budget copies them onto
// the category, where they can still be changed for that budget.
export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.addColumn("account_heads", { detail_labels: { type: "jsonb" } });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropColumn("account_heads", "detail_labels");
}
