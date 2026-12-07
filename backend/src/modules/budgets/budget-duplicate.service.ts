import { randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import { withTransaction } from "@/config/db";
import { ApiError } from "@/utils/ApiError";
import { requireVisibleBudget } from "./budget-access";
import type { Actor } from "./budget.service";
import type { DuplicateBudgetBody } from "./budget.schema";
import type { BudgetRow } from "./budget.repository";

type Row = Record<string, unknown>;

/** Each table in the tree, with the column pointing at its parent table. */
const INCOME_TREE = [
  { table: "income_groups", parent: "budget_id" },
  { table: "income_categories", parent: "group_id" },
  { table: "income_line_items", parent: "category_id" },
  { table: "income_line_item_periods", parent: "line_item_id" },
] as const;
const EXPENSE_TREE = [
  { table: "expense_groups", parent: "budget_id" },
  { table: "expense_categories", parent: "group_id" },
  { table: "expense_line_items", parent: "category_id" },
  { table: "expense_line_item_periods", parent: "line_item_id" },
] as const;

/**
 * Copies one section (income or expense) level by level. Every copied row gets
 * a fresh id and points at the copy of its parent; sort order, codes, amounts
 * and account-head links are kept as they are.
 */
async function copyTree(
  client: PoolClient,
  tree: typeof INCOME_TREE | typeof EXPENSE_TREE,
  fromBudgetId: string,
  toBudgetId: string,
) {
  const now = new Date().toISOString();
  // old parent id -> new parent id, starting from the budget itself.
  let parentIds = new Map<string, string>([[fromBudgetId, toBudgetId]]);

  for (const { table, parent } of tree) {
    const res = await client.query<Row>(`SELECT * FROM ${table} WHERE ${parent} = ANY($1::uuid[])`, [
      [...parentIds.keys()],
    ]);
    if (res.rows.length === 0) return;

    const ids = new Map<string, string>();
    const copies = res.rows.map((row) => {
      const id = randomUUID();
      ids.set(row.id as string, id);
      const copy: Row = { ...row, id, [parent]: parentIds.get(row[parent] as string) };
      if ("created_at" in copy) copy.created_at = now;
      if ("updated_at" in copy) copy.updated_at = now;
      return copy;
    });

    await client.query(`INSERT INTO ${table} SELECT * FROM jsonb_populate_recordset(NULL::${table}, $1::jsonb)`, [
      JSON.stringify(copies),
    ]);
    parentIds = ids;
  }
}

async function titleTaken(client: PoolClient, title: string, financialYear: string) {
  const res = await client.query(
    "SELECT 1 FROM budgets WHERE title = $1 AND financial_year = $2 AND deleted_at IS NULL",
    [title, financialYear],
  );
  return (res.rowCount ?? 0) > 0;
}

/** "Title (Copy)", then "Title (Copy 2)" and so on until the name is free for that year. */
async function freeCopyTitle(client: PoolClient, title: string, financialYear: string) {
  for (let n = 1; ; n++) {
    const candidate = n === 1 ? `${title} (Copy)` : `${title} (Copy ${n})`;
    if (!(await titleTaken(client, candidate, financialYear))) return candidate;
  }
}

/**
 * Makes a new DRAFT owned by the accountant from any budget they can see: the
 * whole income and expense tree is copied, approval and rejection are not.
 */
export async function duplicateBudget(id: string, body: DuplicateBudgetBody, actor: Actor): Promise<BudgetRow> {
  const source = await requireVisibleBudget(id, { id: actor.sub, role: actor.role });
  const financialYear = body.financialYear ?? source.financial_year;

  return withTransaction(async (client) => {
    let title = body.title;
    if (title) {
      if (await titleTaken(client, title, financialYear)) {
        throw ApiError.conflict("A budget with this title already exists for that financial year", [
          { field: "title", message: "Choose a different title or financial year" },
        ]);
      }
    } else {
      title = await freeCopyTitle(client, source.title, financialYear);
    }

    // The previous review's rejection note doesn't belong on a fresh draft.
    const { rejectionReason: _dropped, ...details } = source.details as Record<string, unknown>;
    void _dropped;

    const res = await client.query<BudgetRow>(
      `INSERT INTO budgets (title, title_bn, financial_year, details, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $5)
       RETURNING *`,
      [title, body.titleBn ?? source.title_bn, financialYear, JSON.stringify(details), actor.sub],
    );
    const copy = res.rows[0];

    await copyTree(client, INCOME_TREE, source.id, copy.id);
    await copyTree(client, EXPENSE_TREE, source.id, copy.id);
    return copy;
  });
}
