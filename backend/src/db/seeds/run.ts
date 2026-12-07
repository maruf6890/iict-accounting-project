import "dotenv/config";
import { Pool } from "pg";
import { env } from "@/config/env";
import { logger } from "@/config/logger";
import { seedPermissionsAdmin } from "./001_admin_and_permissions";
import { seedAccountTypesSanityCheck } from "./002_reference_data_check";
import { seedFundsAndGlIndex } from "./003_funds_and_gl_index";
import { seedBanksAndBranches } from "./004_banks_and_branches";
import { seedIictBudget } from "./005_iict_budget_2026_27";
import { seedAccountingPeriods } from "./006_accounting_periods";
import { seedAccountHeadGroups } from "./007_account_head_groups";
import { seedAccountHeadHeadings } from "./008_account_head_headings";
import { seedAccountantAccount } from "./009_accountant_account";
import { pool as appPool } from "@/config/db";

export interface Seed {
  name: string;
  run: (pool: Pool) => Promise<void>;
}

const seeds: Seed[] = [seedPermissionsAdmin, seedAccountTypesSanityCheck, seedFundsAndGlIndex, seedBanksAndBranches, seedIictBudget, seedAccountingPeriods, seedAccountHeadGroups, seedAccountHeadHeadings, seedAccountantAccount];

async function ensureSeedTable(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS _seed_history (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}

async function hasRun(pool: Pool, name: string): Promise<boolean> {
  const res = await pool.query("SELECT 1 FROM _seed_history WHERE name = $1", [name]);
  return (res.rowCount ?? 0) > 0;
}

async function markRun(pool: Pool, name: string): Promise<void> {
  await pool.query("INSERT INTO _seed_history (name) VALUES ($1) ON CONFLICT DO NOTHING", [name]);
}

async function main(): Promise<void> {
  const pool = new Pool({ connectionString: env.DATABASE_URL });
  try {
    await ensureSeedTable(pool);

    for (const seed of seeds) {
      if (await hasRun(pool, seed.name)) {
        logger.info(`⏭  Skipping already-applied seed: ${seed.name}`);
        continue;
      }
      logger.info(`🌱 Running seed: ${seed.name}`);
      await seed.run(pool);
      await markRun(pool, seed.name);
      logger.info(`✅ Completed seed: ${seed.name}`);
    }

    logger.info("All seeds complete.");
  } finally {
    await pool.end();
    // Seeds that reuse app services (e.g. the budget) go through the app's own pool.
    await appPool.end();
  }
}

main().catch((err) => {
  logger.error({ err }, "Seeding failed");
  process.exit(1);
});
