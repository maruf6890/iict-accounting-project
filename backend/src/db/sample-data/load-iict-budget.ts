import "dotenv/config";
import { pool, query } from "@/config/db";
import { logger } from "@/config/logger";
import { incomeSectionBodySchema, expenseSectionBodySchema } from "@/modules/budgets/budget-structure.schema";
import { replaceExpenseSection, replaceIncomeSection } from "@/modules/budgets/budget-structure.service";
import { budgetMeta, expense, income } from "./iict-budget-2026-27";

/**
 * Loads the transcribed IICT 2025-26 / 2026-27 budget as a DRAFT budget.
 * An existing draft with the same title is updated in place; with
 * `onlyIfMissing`, any existing budget of that title is left untouched
 * (used by the seed, so it never overwrites edits made in the app).
 * Returns the budget id, or null when skipped.
 */
export async function loadIictBudget({ onlyIfMissing = false } = {}): Promise<string | null> {
  const admin = await query<{ id: string }>(
    "SELECT id FROM users WHERE role = 'director' AND is_active ORDER BY created_at LIMIT 1",
  );
  if (!admin.rows[0]) throw new Error("No active director found — run the admin seed first.");
  const userId = admin.rows[0].id;

  const existing = await query<{ id: string; status: string }>(
    "SELECT id, status FROM budgets WHERE title = $1 AND deleted_at IS NULL LIMIT 1",
    [budgetMeta.title],
  );
  if (existing.rows[0] && onlyIfMissing) return null;
  if (existing.rows[0] && existing.rows[0].status !== "DRAFT") {
    throw new Error(`"${budgetMeta.title}" exists but is ${existing.rows[0].status}; only drafts are updated.`);
  }

  let budgetId = existing.rows[0]?.id;
  if (budgetId) {
    await query("UPDATE budgets SET title_bn = $2, financial_year = $3, details = $4, updated_by = $5 WHERE id = $1", [
      budgetId,
      budgetMeta.titleBn,
      budgetMeta.financialYear,
      budgetMeta.details,
      userId,
    ]);
  } else {
    const created = await query<{ id: string }>(
      `INSERT INTO budgets (title, title_bn, financial_year, details, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $5) RETURNING id`,
      [budgetMeta.title, budgetMeta.titleBn, budgetMeta.financialYear, budgetMeta.details, userId],
    );
    budgetId = created.rows[0].id;
  }

  // Run through the same validation the API uses.
  await replaceIncomeSection(budgetId, incomeSectionBodySchema.parse(income), userId);
  await replaceExpenseSection(budgetId, expenseSectionBodySchema.parse(expense), userId);
  return budgetId;
}

//   npm run load:sample-budget   (re-loads the data file into the draft)
if (require.main === module) {
  loadIictBudget()
    .then((id) => logger.info(`Loaded "${budgetMeta.title}" (${id})`))
    .catch((err) => {
      logger.error({ err }, "Loading the sample budget failed");
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
