import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

// Access tokens issued before this moment are rejected. Set whenever all of
// a user's sessions are revoked (password change/reset, deactivation), so
// those take effect immediately instead of when the 15-minute token expires.
export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.addColumn("users", { sessions_revoked_at: { type: "timestamptz" } });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropColumn("users", "sessions_revoked_at");
}
