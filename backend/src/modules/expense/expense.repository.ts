import { query } from "@/config/db";

// --- Groups ---------------------------------------------------------------

export interface ExpenseGroupRow {
  id: string;
  budget_id: string;
  code: string | null;
  name: string;
  name_bn: string | null;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}

export async function listGroupsByBudget(budgetId: string): Promise<ExpenseGroupRow[]> {
  const res = await query<ExpenseGroupRow>(
    `SELECT * FROM expense_groups WHERE budget_id = $1 ORDER BY sort_order, name`,
    [budgetId],
  );
  return res.rows;
}

export async function findGroupById(id: string): Promise<ExpenseGroupRow | null> {
  const res = await query<ExpenseGroupRow>(`SELECT * FROM expense_groups WHERE id = $1`, [id]);
  return res.rows[0] ?? null;
}

export async function insertGroup(params: {
  budgetId: string;
  code: string | null;
  name: string;
  nameBn: string | null;
  sortOrder: number;
}): Promise<ExpenseGroupRow> {
  const res = await query<ExpenseGroupRow>(
    `INSERT INTO expense_groups (budget_id, code, name, name_bn, sort_order)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [params.budgetId, params.code, params.name, params.nameBn, params.sortOrder],
  );
  return res.rows[0];
}

export async function updateGroup(
  id: string,
  params: { code?: string | null; name?: string; nameBn?: string | null; sortOrder?: number },
): Promise<ExpenseGroupRow | null> {
  const fields: string[] = [];
  const values: unknown[] = [];
  const map: Record<string, unknown> = {
    code: params.code,
    name: params.name,
    name_bn: params.nameBn,
    sort_order: params.sortOrder,
  };
  for (const [col, val] of Object.entries(map)) {
    if (val !== undefined) {
      values.push(val);
      fields.push(`${col} = $${values.length}`);
    }
  }
  if (fields.length === 0) return findGroupById(id);
  values.push(id);
  const res = await query<ExpenseGroupRow>(
    `UPDATE expense_groups SET ${fields.join(", ")} WHERE id = $${values.length} RETURNING *`,
    values,
  );
  return res.rows[0] ?? null;
}

export async function deleteGroup(id: string): Promise<void> {
  await query(`DELETE FROM expense_groups WHERE id = $1`, [id]);
}

export async function groupHasCategories(id: string): Promise<boolean> {
  const res = await query<{ exists: boolean }>(
    `SELECT EXISTS(SELECT 1 FROM expense_categories WHERE group_id = $1) AS exists`,
    [id],
  );
  return res.rows[0]?.exists ?? false;
}

// --- Categories -------------------------------------------------------------

export interface ExpenseCategoryRow {
  id: string;
  group_id: string;
  code: string | null;
  name: string;
  name_bn: string | null;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}

export async function listCategoriesByGroup(groupId: string): Promise<ExpenseCategoryRow[]> {
  const res = await query<ExpenseCategoryRow>(
    `SELECT * FROM expense_categories WHERE group_id = $1 ORDER BY sort_order, name`,
    [groupId],
  );
  return res.rows;
}

export async function findCategoryById(id: string): Promise<ExpenseCategoryRow | null> {
  const res = await query<ExpenseCategoryRow>(`SELECT * FROM expense_categories WHERE id = $1`, [id]);
  return res.rows[0] ?? null;
}

export async function insertCategory(params: {
  groupId: string;
  code: string | null;
  name: string;
  nameBn: string | null;
  sortOrder: number;
}): Promise<ExpenseCategoryRow> {
  const res = await query<ExpenseCategoryRow>(
    `INSERT INTO expense_categories (group_id, code, name, name_bn, sort_order)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [params.groupId, params.code, params.name, params.nameBn, params.sortOrder],
  );
  return res.rows[0];
}

export async function updateCategory(
  id: string,
  params: { code?: string | null; name?: string; nameBn?: string | null; sortOrder?: number },
): Promise<ExpenseCategoryRow | null> {
  const fields: string[] = [];
  const values: unknown[] = [];
  const map: Record<string, unknown> = {
    code: params.code,
    name: params.name,
    name_bn: params.nameBn,
    sort_order: params.sortOrder,
  };
  for (const [col, val] of Object.entries(map)) {
    if (val !== undefined) {
      values.push(val);
      fields.push(`${col} = $${values.length}`);
    }
  }
  if (fields.length === 0) return findCategoryById(id);
  values.push(id);
  const res = await query<ExpenseCategoryRow>(
    `UPDATE expense_categories SET ${fields.join(", ")} WHERE id = $${values.length} RETURNING *`,
    values,
  );
  return res.rows[0] ?? null;
}

export async function deleteCategory(id: string): Promise<void> {
  await query(`DELETE FROM expense_categories WHERE id = $1`, [id]);
}

export async function categoryHasLineItems(id: string): Promise<boolean> {
  const res = await query<{ exists: boolean }>(
    `SELECT EXISTS(SELECT 1 FROM expense_line_items WHERE category_id = $1) AS exists`,
    [id],
  );
  return res.rows[0]?.exists ?? false;
}

// --- Line items -----------------------------------------------------------

export interface ExpenseLineItemRow {
  id: string;
  category_id: string;
  account_head_id: string | null;
  name: string;
  name_bn: string | null;
  funding_source: string;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}

export async function listLineItemsByCategory(categoryId: string): Promise<ExpenseLineItemRow[]> {
  const res = await query<ExpenseLineItemRow>(
    `SELECT * FROM expense_line_items WHERE category_id = $1 ORDER BY sort_order, name`,
    [categoryId],
  );
  return res.rows;
}

export async function findLineItemById(id: string): Promise<ExpenseLineItemRow | null> {
  const res = await query<ExpenseLineItemRow>(`SELECT * FROM expense_line_items WHERE id = $1`, [id]);
  return res.rows[0] ?? null;
}

export async function insertLineItem(params: {
  categoryId: string;
  accountHeadId: string | null;
  name: string;
  nameBn: string | null;
  fundingSource: string;
  sortOrder: number;
}): Promise<ExpenseLineItemRow> {
  const res = await query<ExpenseLineItemRow>(
    `INSERT INTO expense_line_items (category_id, account_head_id, name, name_bn, funding_source, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [
      params.categoryId,
      params.accountHeadId,
      params.name,
      params.nameBn,
      params.fundingSource,
      params.sortOrder,
    ],
  );
  return res.rows[0];
}

export async function updateLineItem(
  id: string,
  params: {
    accountHeadId?: string | null;
    name?: string;
    nameBn?: string | null;
    fundingSource?: string;
    sortOrder?: number;
  },
): Promise<ExpenseLineItemRow | null> {
  const fields: string[] = [];
  const values: unknown[] = [];
  const map: Record<string, unknown> = {
    account_head_id: params.accountHeadId,
    name: params.name,
    name_bn: params.nameBn,
    funding_source: params.fundingSource,
    sort_order: params.sortOrder,
  };
  for (const [col, val] of Object.entries(map)) {
    if (val !== undefined) {
      values.push(val);
      fields.push(`${col} = $${values.length}`);
    }
  }
  if (fields.length === 0) return findLineItemById(id);
  values.push(id);
  const res = await query<ExpenseLineItemRow>(
    `UPDATE expense_line_items SET ${fields.join(", ")} WHERE id = $${values.length} RETURNING *`,
    values,
  );
  return res.rows[0] ?? null;
}

export async function deleteLineItem(id: string): Promise<void> {
  await query(`DELETE FROM expense_line_items WHERE id = $1`, [id]);
}

// --- Periods ----------------------------------------------------------

export interface ExpenseLineItemPeriodRow {
  id: string;
  line_item_id: string;
  period_key: string;
  batch_label: string | null;
  quantity: string | null;
  unit_label: string | null;
  rate: string | null;
  amount: string;
  allocated_amount: string | null;
}

export async function listPeriodsByLineItem(lineItemId: string): Promise<ExpenseLineItemPeriodRow[]> {
  const res = await query<ExpenseLineItemPeriodRow>(
    `SELECT * FROM expense_line_item_periods WHERE line_item_id = $1 ORDER BY period_key`,
    [lineItemId],
  );
  return res.rows;
}

export async function upsertPeriod(params: {
  lineItemId: string;
  periodKey: string;
  batchLabel: string | null;
  quantity: number | null;
  unitLabel: string | null;
  rate: number | null;
  amount: number;
  allocatedAmount: number | null;
}): Promise<ExpenseLineItemPeriodRow> {
  const res = await query<ExpenseLineItemPeriodRow>(
    `INSERT INTO expense_line_item_periods
       (line_item_id, period_key, batch_label, quantity, unit_label, rate, amount, allocated_amount)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (line_item_id, period_key) DO UPDATE SET
       batch_label = EXCLUDED.batch_label,
       quantity = EXCLUDED.quantity,
       unit_label = EXCLUDED.unit_label,
       rate = EXCLUDED.rate,
       amount = EXCLUDED.amount,
       allocated_amount = EXCLUDED.allocated_amount
     RETURNING *`,
    [
      params.lineItemId,
      params.periodKey,
      params.batchLabel,
      params.quantity,
      params.unitLabel,
      params.rate,
      params.amount,
      params.allocatedAmount,
    ],
  );
  return res.rows[0];
}

export async function deletePeriod(lineItemId: string, periodKey: string): Promise<void> {
  await query(`DELETE FROM expense_line_item_periods WHERE line_item_id = $1 AND period_key = $2`, [
    lineItemId,
    periodKey,
  ]);
}

// --- Budget-id lookups ------------------------------------------------

export async function getBudgetIdForGroup(groupId: string): Promise<string | null> {
  const res = await query<{ budget_id: string }>(
    `SELECT budget_id FROM expense_groups WHERE id = $1`,
    [groupId],
  );
  return res.rows[0]?.budget_id ?? null;
}

export async function getBudgetIdForCategory(categoryId: string): Promise<string | null> {
  const res = await query<{ budget_id: string }>(
    `SELECT g.budget_id FROM expense_categories c
     JOIN expense_groups g ON g.id = c.group_id
     WHERE c.id = $1`,
    [categoryId],
  );
  return res.rows[0]?.budget_id ?? null;
}

export async function getBudgetIdForLineItem(lineItemId: string): Promise<string | null> {
  const res = await query<{ budget_id: string }>(
    `SELECT g.budget_id FROM expense_line_items li
     JOIN expense_categories c ON c.id = li.category_id
     JOIN expense_groups g ON g.id = c.group_id
     WHERE li.id = $1`,
    [lineItemId],
  );
  return res.rows[0]?.budget_id ?? null;
}
