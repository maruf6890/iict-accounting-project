import { query } from "@/config/db";

// --- Groups ---------------------------------------------------------------

export interface IncomeGroupRow {
  id: string;
  budget_id: string;
  name: string;
  name_bn: string | null;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}

export async function listGroupsByBudget(budgetId: string): Promise<IncomeGroupRow[]> {
  const res = await query<IncomeGroupRow>(
    `SELECT * FROM income_groups WHERE budget_id = $1 ORDER BY sort_order, name`,
    [budgetId],
  );
  return res.rows;
}

export async function findGroupById(id: string): Promise<IncomeGroupRow | null> {
  const res = await query<IncomeGroupRow>(`SELECT * FROM income_groups WHERE id = $1`, [id]);
  return res.rows[0] ?? null;
}

export async function insertGroup(params: {
  budgetId: string;
  name: string;
  nameBn: string | null;
  sortOrder: number;
}): Promise<IncomeGroupRow> {
  const res = await query<IncomeGroupRow>(
    `INSERT INTO income_groups (budget_id, name, name_bn, sort_order)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [params.budgetId, params.name, params.nameBn, params.sortOrder],
  );
  return res.rows[0];
}

export async function updateGroup(
  id: string,
  params: { name?: string; nameBn?: string | null; sortOrder?: number },
): Promise<IncomeGroupRow | null> {
  const fields: string[] = [];
  const values: unknown[] = [];
  const map: Record<string, unknown> = {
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
  const res = await query<IncomeGroupRow>(
    `UPDATE income_groups SET ${fields.join(", ")} WHERE id = $${values.length} RETURNING *`,
    values,
  );
  return res.rows[0] ?? null;
}

export async function deleteGroup(id: string): Promise<void> {
  await query(`DELETE FROM income_groups WHERE id = $1`, [id]);
}

export async function groupHasCategories(id: string): Promise<boolean> {
  const res = await query<{ exists: boolean }>(
    `SELECT EXISTS(SELECT 1 FROM income_categories WHERE group_id = $1) AS exists`,
    [id],
  );
  return res.rows[0]?.exists ?? false;
}

// --- Categories -------------------------------------------------------------

export interface IncomeCategoryRow {
  id: string;
  group_id: string;
  code: string | null;
  name: string;
  name_bn: string | null;
  show_university_payable: boolean;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}

export async function listCategoriesByGroup(groupId: string): Promise<IncomeCategoryRow[]> {
  const res = await query<IncomeCategoryRow>(
    `SELECT * FROM income_categories WHERE group_id = $1 ORDER BY sort_order, name`,
    [groupId],
  );
  return res.rows;
}

export async function findCategoryById(id: string): Promise<IncomeCategoryRow | null> {
  const res = await query<IncomeCategoryRow>(`SELECT * FROM income_categories WHERE id = $1`, [id]);
  return res.rows[0] ?? null;
}

export async function insertCategory(params: {
  groupId: string;
  code: string | null;
  name: string;
  nameBn: string | null;
  showUniversityPayable: boolean;
  sortOrder: number;
}): Promise<IncomeCategoryRow> {
  const res = await query<IncomeCategoryRow>(
    `INSERT INTO income_categories (group_id, code, name, name_bn, show_university_payable, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [
      params.groupId,
      params.code,
      params.name,
      params.nameBn,
      params.showUniversityPayable,
      params.sortOrder,
    ],
  );
  return res.rows[0];
}

export async function updateCategory(
  id: string,
  params: {
    code?: string | null;
    name?: string;
    nameBn?: string | null;
    showUniversityPayable?: boolean;
    sortOrder?: number;
  },
): Promise<IncomeCategoryRow | null> {
  const fields: string[] = [];
  const values: unknown[] = [];
  const map: Record<string, unknown> = {
    code: params.code,
    name: params.name,
    name_bn: params.nameBn,
    show_university_payable: params.showUniversityPayable,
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
  const res = await query<IncomeCategoryRow>(
    `UPDATE income_categories SET ${fields.join(", ")} WHERE id = $${values.length} RETURNING *`,
    values,
  );
  return res.rows[0] ?? null;
}

export async function deleteCategory(id: string): Promise<void> {
  await query(`DELETE FROM income_categories WHERE id = $1`, [id]);
}

export async function categoryHasLineItems(id: string): Promise<boolean> {
  const res = await query<{ exists: boolean }>(
    `SELECT EXISTS(SELECT 1 FROM income_line_items WHERE category_id = $1) AS exists`,
    [id],
  );
  return res.rows[0]?.exists ?? false;
}

// --- Line items -----------------------------------------------------------

export interface IncomeLineItemRow {
  id: string;
  category_id: string;
  account_head_id: string | null;
  name: string;
  name_bn: string | null;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}

export async function listLineItemsByCategory(categoryId: string): Promise<IncomeLineItemRow[]> {
  const res = await query<IncomeLineItemRow>(
    `SELECT * FROM income_line_items WHERE category_id = $1 ORDER BY sort_order, name`,
    [categoryId],
  );
  return res.rows;
}

export async function findLineItemById(id: string): Promise<IncomeLineItemRow | null> {
  const res = await query<IncomeLineItemRow>(`SELECT * FROM income_line_items WHERE id = $1`, [id]);
  return res.rows[0] ?? null;
}

export async function insertLineItem(params: {
  categoryId: string;
  accountHeadId: string | null;
  name: string;
  nameBn: string | null;
  sortOrder: number;
}): Promise<IncomeLineItemRow> {
  const res = await query<IncomeLineItemRow>(
    `INSERT INTO income_line_items (category_id, account_head_id, name, name_bn, sort_order)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [params.categoryId, params.accountHeadId, params.name, params.nameBn, params.sortOrder],
  );
  return res.rows[0];
}

export async function updateLineItem(
  id: string,
  params: {
    accountHeadId?: string | null;
    name?: string;
    nameBn?: string | null;
    sortOrder?: number;
  },
): Promise<IncomeLineItemRow | null> {
  const fields: string[] = [];
  const values: unknown[] = [];
  const map: Record<string, unknown> = {
    account_head_id: params.accountHeadId,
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
  if (fields.length === 0) return findLineItemById(id);
  values.push(id);
  const res = await query<IncomeLineItemRow>(
    `UPDATE income_line_items SET ${fields.join(", ")} WHERE id = $${values.length} RETURNING *`,
    values,
  );
  return res.rows[0] ?? null;
}

export async function deleteLineItem(id: string): Promise<void> {
  await query(`DELETE FROM income_line_items WHERE id = $1`, [id]);
}

// --- Periods ----------------------------------------------------------

export interface IncomeLineItemPeriodRow {
  id: string;
  line_item_id: string;
  period_key: string;
  batch_label: string | null;
  count: number | null;
  rate: string | null; // numeric comes back as string from pg
  amount: string;
  allocated_amount: string | null;
  university_payable_percent: string | null;
}

export async function listPeriodsByLineItem(lineItemId: string): Promise<IncomeLineItemPeriodRow[]> {
  const res = await query<IncomeLineItemPeriodRow>(
    `SELECT * FROM income_line_item_periods WHERE line_item_id = $1 ORDER BY period_key`,
    [lineItemId],
  );
  return res.rows;
}

export async function upsertPeriod(params: {
  lineItemId: string;
  periodKey: string;
  batchLabel: string | null;
  count: number | null;
  rate: number | null;
  amount: number;
  allocatedAmount: number | null;
  universityPayablePercent: number | null;
}): Promise<IncomeLineItemPeriodRow> {
  const res = await query<IncomeLineItemPeriodRow>(
    `INSERT INTO income_line_item_periods
       (line_item_id, period_key, batch_label, count, rate, amount, allocated_amount, university_payable_percent)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (line_item_id, period_key) DO UPDATE SET
       batch_label = EXCLUDED.batch_label,
       count = EXCLUDED.count,
       rate = EXCLUDED.rate,
       amount = EXCLUDED.amount,
       allocated_amount = EXCLUDED.allocated_amount,
       university_payable_percent = EXCLUDED.university_payable_percent
     RETURNING *`,
    [
      params.lineItemId,
      params.periodKey,
      params.batchLabel,
      params.count,
      params.rate,
      params.amount,
      params.allocatedAmount,
      params.universityPayablePercent,
    ],
  );
  return res.rows[0];
}

export async function deletePeriod(lineItemId: string, periodKey: string): Promise<void> {
  await query(`DELETE FROM income_line_item_periods WHERE line_item_id = $1 AND period_key = $2`, [
    lineItemId,
    periodKey,
  ]);
}

// --- Budget-id lookups (for editability checks in the service layer) -----

export async function getBudgetIdForGroup(groupId: string): Promise<string | null> {
  const res = await query<{ budget_id: string }>(
    `SELECT budget_id FROM income_groups WHERE id = $1`,
    [groupId],
  );
  return res.rows[0]?.budget_id ?? null;
}

export async function getBudgetIdForCategory(categoryId: string): Promise<string | null> {
  const res = await query<{ budget_id: string }>(
    `SELECT g.budget_id FROM income_categories c
     JOIN income_groups g ON g.id = c.group_id
     WHERE c.id = $1`,
    [categoryId],
  );
  return res.rows[0]?.budget_id ?? null;
}

export async function getBudgetIdForLineItem(lineItemId: string): Promise<string | null> {
  const res = await query<{ budget_id: string }>(
    `SELECT g.budget_id FROM income_line_items li
     JOIN income_categories c ON c.id = li.category_id
     JOIN income_groups g ON g.id = c.group_id
     WHERE li.id = $1`,
    [lineItemId],
  );
  return res.rows[0]?.budget_id ?? null;
}
