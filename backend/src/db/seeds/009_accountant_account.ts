import type { Pool } from "pg";
import { env } from "@/config/env";
import { logger } from "@/config/logger";
import { hashPassword } from "@/utils/password";
import type { Seed } from "./run";

// The app starts with two accounts: the director (001) and an accountant. The
// director can only review budgets, so the budgets that were seeded under the
// director are handed to the accountant, who owns and edits them.

export const seedAccountantAccount: Seed = {
  name: "009_accountant_account",
  async run(pool: Pool): Promise<void> {
    let accountant = await pool.query<{ id: string }>(
      "SELECT id FROM users WHERE lower(email) = lower($1) AND role = 'accountant'",
      [env.SEED_ACCOUNTANT_EMAIL],
    );

    if (!accountant.rows[0]) {
      if (!env.SEED_ACCOUNTANT_PASSWORD) {
        // Not marked as done, so setting the password and re-running the seed finishes the job.
        throw new Error("Set SEED_ACCOUNTANT_PASSWORD (at least 8 characters) to create the accountant account.");
      }
      accountant = await pool.query<{ id: string }>(
        `INSERT INTO users (first_name, last_name, job_title, email, phone, password_hash, role, is_active)
         VALUES ($1, $2, 'Accountant', $3, '0000000000', $4, 'accountant', true)
         RETURNING id`,
        [
          env.SEED_ACCOUNTANT_FIRST_NAME,
          env.SEED_ACCOUNTANT_LAST_NAME,
          env.SEED_ACCOUNTANT_EMAIL,
          await hashPassword(env.SEED_ACCOUNTANT_PASSWORD),
        ],
      );
    }

    const moved = await pool.query(
      `UPDATE budgets SET created_by = $1, updated_by = $1
       WHERE created_by IN (SELECT id FROM users WHERE role = 'director')`,
      [accountant.rows[0].id],
    );
    logger.info(`Moved ${moved.rowCount ?? 0} budget(s) from the director to the accountant`);
  },
};
