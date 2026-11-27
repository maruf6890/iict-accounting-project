import type { Pool } from "pg";
import { env } from "@/config/env";
import { hashPassword } from "@/utils/password";
import type { Seed } from "./run";

export const seedPermissionsAdmin: Seed = {
  name: "001_admin_and_permissions",
  async run(pool: Pool): Promise<void> {
    // Permissions are also inserted by the migration itself; this UPSERT
    // just guarantees the seed is safe to run standalone / re-run.
    await pool.query(`
      INSERT INTO permissions (id, code, label, description) VALUES
        (1, 'audit_log',          'Audit Log',            'View the system''s audit trail'),
        (2, 'manage_user',        'Manage Users',          'Create, edit, and remove accounts'),
        (3, 'edit_budget',        'Edit Budget',           'Create and modify budget line items'),
        (4, 'audit_budget_bills', 'Audit Budget & Bills',  'Review and approve budget entries and bills')
      ON CONFLICT (id) DO UPDATE SET
        code = EXCLUDED.code,
        label = EXCLUDED.label,
        description = EXCLUDED.description;
    `);

    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [
      env.SEED_ADMIN_EMAIL,
    ]);

    if ((existing.rowCount ?? 0) > 0) {
      return;
    }

    if (!env.SEED_ADMIN_PASSWORD) {
      throw new Error("Set SEED_ADMIN_PASSWORD (at least 8 characters) to create the first admin account.");
    }
    const passwordHash = await hashPassword(env.SEED_ADMIN_PASSWORD);

    const inserted = await pool.query<{ id: string }>(
      `INSERT INTO users (first_name, last_name, job_title, email, phone, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, 'director', true)
       RETURNING id`,
      [
        env.SEED_ADMIN_FIRST_NAME,
        env.SEED_ADMIN_LAST_NAME,
        "Director",
        env.SEED_ADMIN_EMAIL,
        "0000000000",
        passwordHash,
      ],
    );

    const userId = inserted.rows[0].id;

    // Directors are a super-role in the auth middleware, but we still grant
    // all explicit permissions so permission listings reflect reality.
    await pool.query(
      `INSERT INTO user_permissions (user_id, permission_id)
       SELECT $1, id FROM permissions
       ON CONFLICT DO NOTHING`,
      [userId],
    );
  },
};
