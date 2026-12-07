import "dotenv/config";
import { pool, query } from "@/config/db";
import { env } from "@/config/env";
import { logger } from "@/config/logger";
import { incomeSectionBodySchema, expenseSectionBodySchema } from "@/modules/budgets/budget-structure.schema";
import { replaceExpenseSection, replaceIncomeSection } from "@/modules/budgets/budget-structure.service";
import { budgetMeta, expense, income } from "./iict-budget-2026-27";

/**
 * Loads the IICT 2025-26 / 2026-27 budget (generated from the budget workbook) as a DRAFT budget.
 * An existing draft with the same title is updated in place; with
 * `onlyIfMissing`, any existing budget of that title is left untouched
 * (used by the seed, so it never overwrites edits made in the app).
 * The owner is `ownerEmail` if given, otherwise the seeded accountant
 * (SEED_ACCOUNTANT_EMAIL in .env), otherwise the seeded admin, otherwise the
 * first active director.
 * Returns the budget id, or null when skipped.
 */
export async function loadIictBudget({
  onlyIfMissing = false,
  ownerEmail,
}: { onlyIfMissing?: boolean; ownerEmail?: string } = {}): Promise<string | null> {
  const byEmail = (email: string) =>
    query<{ id: string }>("SELECT id FROM users WHERE lower(email) = lower($1) AND is_active LIMIT 1", [email]);
  let owner = await byEmail(ownerEmail ?? env.SEED_ACCOUNTANT_EMAIL);
  if (!owner.rows[0] && ownerEmail) throw new Error(`No active user with email ${ownerEmail}.`);
  if (!owner.rows[0]) owner = await byEmail(env.SEED_ADMIN_EMAIL);
  if (!owner.rows[0]) {
    owner = await query<{ id: string }>("SELECT id FROM users WHERE role = 'director' AND is_active ORDER BY created_at LIMIT 1");
  }
  if (!owner.rows[0]) throw new Error("No active director found — run the admin seed first.");
  const userId = owner.rows[0].id;

  if (onlyIfMissing) {
    const any = await query("SELECT 1 FROM budgets WHERE title = $1 AND deleted_at IS NULL LIMIT 1", [budgetMeta.title]);
    if (any.rows[0]) return null;
  }
  // Only a draft is updated; submitted, approved or archived budgets are never
  // touched. Titles must be unique per financial year, so when another budget
  // already has the title, the new draft is created as "<title> (Excel)".
  const altTitle = `${budgetMeta.title} (Excel)`;
  const existing = await query<{ id: string; title: string }>(
    `SELECT id, title FROM budgets
     WHERE title = ANY($1) AND financial_year = $2 AND status = 'DRAFT' AND deleted_at IS NULL
     ORDER BY created_at DESC LIMIT 1`,
    [[budgetMeta.title, altTitle], budgetMeta.financialYear],
  );
  let title = existing.rows[0]?.title ?? budgetMeta.title;
  if (!existing.rows[0]) {
    const taken = await query<{ title: string }>(
      "SELECT title FROM budgets WHERE title = ANY($1) AND financial_year = $2 AND deleted_at IS NULL",
      [[budgetMeta.title, altTitle], budgetMeta.financialYear],
    );
    const used = new Set(taken.rows.map((r) => r.title));
    if (!used.has(budgetMeta.title)) title = budgetMeta.title;
    else if (!used.has(altTitle)) title = altTitle;
    else throw new Error(`Both "${budgetMeta.title}" and "${altTitle}" already exist and are not drafts.`);
  }

  let budgetId = existing.rows[0]?.id;
  if (budgetId) {
    // Saving a draft requires being its creator, so the draft moves to the owner chosen above.
    await query(
      "UPDATE budgets SET title_bn = $2, financial_year = $3, details = $4, created_by = $5, updated_by = $5 WHERE id = $1",
      [
        budgetId,
        budgetMeta.titleBn,
        budgetMeta.financialYear,
        budgetMeta.details,
        userId,
      ],
    );
  } else {
    const created = await query<{ id: string }>(
      `INSERT INTO budgets (title, title_bn, financial_year, details, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $5) RETURNING id`,
      [title, budgetMeta.titleBn, budgetMeta.financialYear, budgetMeta.details, userId],
    );
    budgetId = created.rows[0].id;
  }

  // Run through the same validation the API uses.
  await replaceIncomeSection(budgetId, incomeSectionBodySchema.parse(income), userId);
  await replaceExpenseSection(budgetId, expenseSectionBodySchema.parse(expense), userId);
  logger.info(`Budget title: "${title}"`);
  return budgetId;
}

//   npm run load:sample-budget                          (owned by SEED_ACCOUNTANT_EMAIL from .env)
//   npm run load:sample-budget -- --owner=you@sust.edu  (owned by that user)
if (require.main === module) {
  const ownerArg = process.argv.find((a) => a.startsWith("--owner="));
  loadIictBudget({ ownerEmail: ownerArg?.slice("--owner=".length) || process.env.BUDGET_OWNER_EMAIL })
    .then((id) => logger.info(`Loaded the budget (${id})`))
    .catch((err) => {
      logger.error({ err }, "Loading the sample budget failed");
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
