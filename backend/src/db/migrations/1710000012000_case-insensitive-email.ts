import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

// Emails are compared case-insensitively: "Admin@IICT.local" and
// "admin@iict.local" are the same account. Existing emails are stored in
// lower case and uniqueness is enforced on lower(email).
export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.sql(`UPDATE users SET email = lower(email) WHERE email <> lower(email);`);
  pgm.dropConstraint("users", "users_email_unique");
  pgm.sql(`CREATE UNIQUE INDEX users_email_lower_unique_idx ON users (lower(email));`);
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.sql(`DROP INDEX IF EXISTS users_email_lower_unique_idx;`);
  pgm.addConstraint("users", "users_email_unique", "UNIQUE (email)");
}
