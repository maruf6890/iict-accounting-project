import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

// Three fixed roles replace the role + permission model:
//   director   – the single head account: views everything, creates users, approves budgets
//   accountant – does the accounting work and creates users
//   guest      – read-only, sees approved budgets only
// Permission codes and API keys are removed; routes check the role directly.
export async function up(pgm: MigrationBuilder): Promise<void> {
  // Keep the oldest director; any extra ones become accountants.
  pgm.sql(`
    UPDATE users SET role = 'accountant'
    WHERE role = 'director'
      AND id <> (SELECT id FROM users WHERE role = 'director' ORDER BY created_at, id LIMIT 1);
  `);
  pgm.sql(`UPDATE users SET role = 'accountant' WHERE role IN ('officer', 'teacher');`);

  pgm.dropConstraint("users", "users_role_check", { ifExists: true });
  pgm.addConstraint("users", "users_role_check", {
    check: "role IN ('director', 'accountant', 'guest')",
  });
  // At most one director row can ever exist.
  pgm.createIndex("users", "role", {
    name: "users_single_director_idx",
    unique: true,
    where: "role = 'director'",
  });

  pgm.dropTable("user_permissions");
  pgm.dropTable("permissions");
  pgm.dropTable("api_keys");
}

export async function down(): Promise<void> {
  throw new Error("Irreversible migration: permissions and API keys were dropped");
}
