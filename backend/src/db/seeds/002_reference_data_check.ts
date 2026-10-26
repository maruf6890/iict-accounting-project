import type { Pool } from "pg";
import type { Seed } from "./run";

export const seedAccountTypesSanityCheck: Seed = {
  name: "002_reference_data_check",
  async run(pool: Pool): Promise<void> {
    await pool.query(`
      INSERT INTO account_types (id, code, label) VALUES
        (1, 'income',    'Income'),
        (2, 'expense',   'Expense'),
        (3, 'asset',     'Asset'),
        (4, 'liability', 'Liability')
      ON CONFLICT (id) DO UPDATE SET
        code = EXCLUDED.code,
        label = EXCLUDED.label;
    `);
  },
};
