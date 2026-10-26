import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

// Income groups get a code ("A", "B" …) like expense groups already have,
// matching the group numbering used on the budget documents.
export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.addColumn("income_groups", { code: { type: "text" } });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropColumn("income_groups", "code");
}
