import type { PoolClient } from "pg";
import { query, withTransaction } from "@/config/db";
import { ApiError } from "@/utils/ApiError";
import { canSeeBudget, requireVisibleBudget, type Viewer } from "./budget-access";
import type { ExpenseSectionBody, IncomeSectionBody } from "./budget-structure.schema";

const PERIOD_KEYS = ["approved", "actual", "revised", "proposed"] as const;
type PeriodKey = (typeof PERIOD_KEYS)[number];

/** pg returns NUMERIC as strings; keep nulls, turn the rest into numbers. */
const num = (v: string | number | null): number | null => (v === null ? null : Number(v));

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

interface GroupRow { id: string; code: string | null; name: string; name_bn: string | null }
interface CategoryRow extends GroupRow {
  group_id: string;
  show_university_payable?: boolean;
  detail_labels: Record<string, string> | null;
  remarks?: string | null;
}
interface ItemRow {
  id: string;
  category_id: string;
  code: string | null;
  name: string;
  name_bn: string | null;
  funding_source?: string;
  remarks?: string | null;
}
interface PeriodRow {
  line_item_id: string;
  period_key: PeriodKey;
  batch_label: string | null;
  amount: string;
  allocated_amount: string | null;
  count?: number | null;
  rate: string | null;
  university_payable_percent?: string | null;
  quantity?: string | null;
  unit_label?: string | null;
}

async function loadSection(budgetId: string, kind: "income" | "expense") {
  const t = kind; // table prefix: income_* or expense_*
  const [groups, categories, items, periods] = await Promise.all([
    query<GroupRow>(
      `SELECT id, code, name, name_bn FROM ${t}_groups WHERE budget_id = $1 ORDER BY sort_order, created_at`,
      [budgetId],
    ),
    query<CategoryRow>(
      `SELECT c.* FROM ${t}_categories c JOIN ${t}_groups g ON g.id = c.group_id
       WHERE g.budget_id = $1 ORDER BY c.sort_order, c.created_at`,
      [budgetId],
    ),
    query<ItemRow>(
      `SELECT li.* FROM ${t}_line_items li
       JOIN ${t}_categories c ON c.id = li.category_id
       JOIN ${t}_groups g ON g.id = c.group_id
       WHERE g.budget_id = $1 ORDER BY li.sort_order, li.created_at`,
      [budgetId],
    ),
    query<PeriodRow>(
      `SELECT p.* FROM ${t}_line_item_periods p
       JOIN ${t}_line_items li ON li.id = p.line_item_id
       JOIN ${t}_categories c ON c.id = li.category_id
       JOIN ${t}_groups g ON g.id = c.group_id
       WHERE g.budget_id = $1`,
      [budgetId],
    ),
  ]);

  const periodsByItem = new Map<string, Map<PeriodKey, PeriodRow>>();
  for (const p of periods.rows) {
    if (!periodsByItem.has(p.line_item_id)) periodsByItem.set(p.line_item_id, new Map());
    periodsByItem.get(p.line_item_id)!.set(p.period_key, p);
  }

  const cell = (p: PeriodRow | undefined) =>
    kind === "income"
      ? {
          batchLabel: p?.batch_label ?? null,
          count: p?.count ?? null,
          rate: num(p?.rate ?? null),
          amount: num(p?.amount ?? 0) ?? 0,
          allocatedAmount: num(p?.allocated_amount ?? null),
          universityPayablePercent: num(p?.university_payable_percent ?? null),
        }
      : {
          batchLabel: p?.batch_label ?? null,
          quantity: num(p?.quantity ?? null),
          unitLabel: p?.unit_label ?? null,
          rate: num(p?.rate ?? null),
          amount: num(p?.amount ?? 0) ?? 0,
          allocatedAmount: num(p?.allocated_amount ?? null),
        };

  return groups.rows.map((g) => ({
    id: g.id,
    code: g.code,
    name: g.name,
    nameBn: g.name_bn,
    categories: categories.rows
      .filter((c) => c.group_id === g.id)
      .map((c) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        nameBn: c.name_bn,
        detailLabels: c.detail_labels,
        ...(kind === "income"
          ? { showUniversityPayable: c.show_university_payable ?? true }
          : { remarks: c.remarks ?? null }),
        lineItems: items.rows
          .filter((li) => li.category_id === c.id)
          .map((li) => ({
            id: li.id,
            code: li.code,
            name: li.name,
            nameBn: li.name_bn,
            ...(kind === "expense" ? { fundingSource: li.funding_source, remarks: li.remarks ?? null } : {}),
            periods: Object.fromEntries(
              PERIOD_KEYS.map((k) => [k, cell(periodsByItem.get(li.id)?.get(k))]),
            ),
          })),
      })),
  }));
}

export async function getBudgetStructure(budgetId: string, viewer: Viewer) {
  const budget = await requireVisibleBudget(budgetId, viewer);
  const [income, expense] = await Promise.all([loadSection(budgetId, "income"), loadSection(budgetId, "expense")]);
  const details = (budget.details ?? {}) as Record<string, unknown>;
  const opening = details.openingBalance;
  return {
    budget: {
      id: budget.id,
      title: budget.title,
      titleBn: budget.title_bn,
      financialYear: budget.financial_year,
      status: budget.status,
      updatedAt: budget.updated_at.toISOString(),
    },
    openingBalance: opening && typeof opening === "object" ? (opening as Record<string, number>) : null,
    openingBalanceLabel: typeof details.openingBalanceLabel === "string" ? details.openingBalanceLabel : null,
    actualAsOf: typeof details.actualAsOf === "string" ? details.actualAsOf : null,
    rejectionReason: typeof details.rejectionReason === "string" ? details.rejectionReason : null,
    rejectedAt: typeof details.rejectedAt === "string" ? details.rejectedAt : null,
    income,
    expense,
  };
}

// ---------------------------------------------------------------------------
// Saving: replace a whole section in one transaction
// ---------------------------------------------------------------------------

/** Locks the budget row for the rest of the transaction and checks it's still a draft. */
async function lockEditableBudget(client: PoolClient, budgetId: string, userId: string) {
  const res = await client.query<{ status: string; deleted_at: Date | null; created_by: string }>(
    "SELECT status, deleted_at, created_by FROM budgets WHERE id = $1 FOR UPDATE",
    [budgetId],
  );
  const budget = res.rows[0];
  if (!budget || budget.deleted_at || !canSeeBudget(budget, { id: userId })) throw ApiError.notFound("Budget not found");
  if (budget.status !== "DRAFT") {
    throw ApiError.conflict("This budget is not editable in its current status", [
      { field: "status", message: `Current status is ${budget.status}. Only DRAFT budgets can be edited.` },
    ]);
  }
  await client.query("UPDATE budgets SET updated_by = $2, updated_at = now() WHERE id = $1", [budgetId, userId]);
}

/** Stores the surplus brought forward in the budget's details (the PDF reads it from there). */
async function saveOpeningBalance(client: PoolClient, budgetId: string, body: IncomeSectionBody) {
  if (body.openingBalance === undefined && body.openingBalanceLabel === undefined) return;
  const res = await client.query<{ details: Record<string, unknown> }>("SELECT details FROM budgets WHERE id = $1", [budgetId]);
  const details = { ...(res.rows[0]?.details ?? {}) };

  if (body.openingBalance !== undefined) {
    const entries = Object.entries(body.openingBalance ?? {}).filter(([, v]) => typeof v === "number");
    if (entries.length > 0) details.openingBalance = Object.fromEntries(entries);
    else delete details.openingBalance;
  }
  if (body.openingBalanceLabel !== undefined) {
    if (body.openingBalanceLabel) details.openingBalanceLabel = body.openingBalanceLabel;
    else delete details.openingBalanceLabel;
  }
  // No balance means no label either.
  if (!details.openingBalance) delete details.openingBalanceLabel;

  await client.query("UPDATE budgets SET details = $2::jsonb WHERE id = $1", [budgetId, JSON.stringify(details)]);
}

const isBlankCell = (cell: Record<string, unknown> | undefined) =>
  !cell || Object.entries(cell).every(([k, v]) => v === null || v === undefined || v === "" || (k === "amount" && v === 0));

export async function replaceIncomeSection(budgetId: string, body: IncomeSectionBody, userId: string) {
  await withTransaction(async (client) => {
    await lockEditableBudget(client, budgetId, userId);
    await saveOpeningBalance(client, budgetId, body);
    await client.query("DELETE FROM income_groups WHERE budget_id = $1", [budgetId]);

    for (const [gi, group] of body.groups.entries()) {
      const g = await client.query<{ id: string }>(
        `INSERT INTO income_groups (budget_id, code, name, name_bn, sort_order) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [budgetId, group.code || null, group.name, group.nameBn || null, gi],
      );
      for (const [ci, category] of group.categories.entries()) {
        const c = await client.query<{ id: string }>(
          `INSERT INTO income_categories (group_id, code, name, name_bn, show_university_payable, detail_labels, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
          [g.rows[0].id, category.code || null, category.name, category.nameBn || null, category.showUniversityPayable,
           category.detailLabels ?? null, ci],
        );
        for (const [li, item] of category.lineItems.entries()) {
          const l = await client.query<{ id: string }>(
            `INSERT INTO income_line_items (category_id, code, name, name_bn, sort_order)
             VALUES ($1, $2, $3, $4, $5) RETURNING id`,
            [c.rows[0].id, item.code || null, item.name, item.nameBn || null, li],
          );
          for (const key of PERIOD_KEYS) {
            const p = item.periods[key];
            if (!p || isBlankCell(p)) continue;
            await client.query(
              `INSERT INTO income_line_item_periods
                 (line_item_id, period_key, batch_label, count, rate, amount, allocated_amount, university_payable_percent)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
              [l.rows[0].id, key, p.batchLabel || null, p.count ?? null, p.rate ?? null, p.amount,
               p.allocatedAmount ?? null, p.universityPayablePercent ?? null],
            );
          }
        }
      }
    }
  });
  return getBudgetStructure(budgetId, { id: userId });
}

export async function replaceExpenseSection(budgetId: string, body: ExpenseSectionBody, userId: string) {
  await withTransaction(async (client) => {
    await lockEditableBudget(client, budgetId, userId);
    await client.query("DELETE FROM expense_groups WHERE budget_id = $1", [budgetId]);

    for (const [gi, group] of body.groups.entries()) {
      const g = await client.query<{ id: string }>(
        `INSERT INTO expense_groups (budget_id, code, name, name_bn, sort_order) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [budgetId, group.code || null, group.name, group.nameBn || null, gi],
      );
      for (const [ci, category] of group.categories.entries()) {
        const c = await client.query<{ id: string }>(
          `INSERT INTO expense_categories (group_id, code, name, name_bn, detail_labels, remarks, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
          [g.rows[0].id, category.code || null, category.name, category.nameBn || null, category.detailLabels ?? null,
           category.remarks || null, ci],
        );
        for (const [li, item] of category.lineItems.entries()) {
          const l = await client.query<{ id: string }>(
            `INSERT INTO expense_line_items (category_id, code, name, name_bn, funding_source, remarks, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
            [c.rows[0].id, item.code || null, item.name, item.nameBn || null, item.fundingSource, item.remarks || null, li],
          );
          for (const key of PERIOD_KEYS) {
            const p = item.periods[key];
            if (!p || isBlankCell(p)) continue;
            await client.query(
              `INSERT INTO expense_line_item_periods
                 (line_item_id, period_key, batch_label, quantity, unit_label, rate, amount, allocated_amount)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
              [l.rows[0].id, key, p.batchLabel || null, p.quantity ?? null, p.unitLabel || null, p.rate ?? null,
               p.amount, p.allocatedAmount ?? null],
            );
          }
        }
      }
    }
  });
  return getBudgetStructure(budgetId, { id: userId });
}
