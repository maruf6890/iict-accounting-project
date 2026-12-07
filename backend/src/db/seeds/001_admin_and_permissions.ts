import type { Pool } from "pg";
import { env } from "@/config/env";
import { hashPassword } from "@/utils/password";
import type { Seed } from "./run";

export const seedPermissionsAdmin: Seed = {
  name: "001_admin_and_permissions",
  async run(pool: Pool): Promise<void> {
    // There is only ever one director; skip if the account already exists.
    const existing = await pool.query("SELECT id FROM users WHERE role = 'director'");

    if ((existing.rowCount ?? 0) > 0) {
      return;
    }

    if (!env.SEED_ADMIN_PASSWORD) {
      throw new Error("Set SEED_ADMIN_PASSWORD (at least 8 characters) to create the first admin account.");
    }
    const passwordHash = await hashPassword(env.SEED_ADMIN_PASSWORD);

    await pool.query(
      `INSERT INTO users (first_name, last_name, job_title, email, phone, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, 'director', true)`,
      [
        env.SEED_ADMIN_FIRST_NAME,
        env.SEED_ADMIN_LAST_NAME,
        "Director",
        env.SEED_ADMIN_EMAIL,
        "0000000000",
        passwordHash,
      ],
    );
  },
};
