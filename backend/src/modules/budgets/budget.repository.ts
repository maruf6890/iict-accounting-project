import { query } from "@/config/db";
import type { UserRole } from "@/utils/jwt";
import type { ListBudgetsQuery } from "./budget.schema";

export interface BudgetRow {
  id: string;
  title: string;
  title_bn: string | null;
  financial_year: string;
  status: string;
  details: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
  created_by: string;
  updated_by: string;
  deleted_by: string | null;
  approved_at: Date | null;
  approved_by: string | null;
}

export async function list(
  filters: ListBudgetsQuery,
  viewer: { id: string; role: UserRole },
): Promise<{ rows: BudgetRow[]; total: number }> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (viewer.role === "guest") {
    // Guests see approved budgets only.
    conditions.push(`status = 'APPROVED'`);
  } else {
    // Drafts are private to their creator.
    params.push(viewer.id);
    conditions.push(`(status <> 'DRAFT' OR created_by = $${params.length})`);
  }

  if (!filters.includeDeleted || viewer.role === "guest") {
    conditions.push(`deleted_at IS NULL`);
  }
  if (filters.status) {
    params.push(filters.status);
    conditions.push(`status = $${params.length}`);
  }
  if (filters.financialYear) {
    params.push(filters.financialYear);
    conditions.push(`financial_year = $${params.length}`);
  }
  if (filters.search) {
    params.push(`%${filters.search}%`);
    conditions.push(`title ILIKE $${params.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const countRes = await query<{ count: string }>(`SELECT COUNT(*) FROM budgets ${where}`, params);
  const total = Number(countRes.rows[0]?.count ?? 0);

  const limit = filters.pageSize;
  const offset = (filters.page - 1) * filters.pageSize;
  params.push(limit, offset);

  const rowsRes = await query<BudgetRow>(
    `SELECT * FROM budgets ${where}
     ORDER BY created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );

  return { rows: rowsRes.rows, total };
}

/** Name and job title of each creator, for showing who prepared a budget. */
export async function findCreators(userIds: string[]): Promise<Map<string, { name: string; title: string }>> {
  const map = new Map<string, { name: string; title: string }>();
  if (userIds.length === 0) return map;
  const res = await query<{ id: string; first_name: string; last_name: string; job_title: string }>(
    "SELECT id, first_name, last_name, job_title FROM users WHERE id = ANY($1::uuid[])",
    [userIds],
  );
  for (const u of res.rows) map.set(u.id, { name: `${u.first_name} ${u.last_name}`.trim(), title: u.job_title });
  return map;
}

export async function findById(id: string): Promise<BudgetRow | null> {
  const res = await query<BudgetRow>(`SELECT * FROM budgets WHERE id = $1`, [id]);
  return res.rows[0] ?? null;
}

export interface InsertBudgetParams {
  title: string;
  titleBn: string | null;
  financialYear: string;
  details: Record<string, unknown>;
  createdBy: string;
}

export async function insert(params: InsertBudgetParams): Promise<BudgetRow> {
  const res = await query<BudgetRow>(
    `INSERT INTO budgets (title, title_bn, financial_year, details, created_by, updated_by)
     VALUES ($1, $2, $3, $4, $5, $5)
     RETURNING *`,
    [params.title, params.titleBn, params.financialYear, JSON.stringify(params.details), params.createdBy],
  );
  return res.rows[0];
}

export interface UpdateBudgetParams {
  title?: string;
  titleBn?: string | null;
  financialYear?: string;
  details?: Record<string, unknown>;
  updatedBy: string;
}

export async function update(id: string, params: UpdateBudgetParams): Promise<BudgetRow | null> {
  const fields: string[] = [`updated_by = $1`];
  const values: unknown[] = [params.updatedBy];

  const columnMap: Record<string, unknown> = {
    title: params.title,
    title_bn: params.titleBn,
    financial_year: params.financialYear,
    details: params.details === undefined ? undefined : JSON.stringify(params.details),
  };

  for (const [column, value] of Object.entries(columnMap)) {
    if (value !== undefined) {
      values.push(value);
      fields.push(`${column} = $${values.length}`);
    }
  }

  values.push(id);
  const res = await query<BudgetRow>(
    `UPDATE budgets SET ${fields.join(", ")} WHERE id = $${values.length} AND deleted_at IS NULL
     RETURNING *`,
    values,
  );
  return res.rows[0] ?? null;
}

export async function setStatus(
  id: string,
  status: string,
  updatedBy: string,
  approval?: { approvedAt: Date | null; approvedBy: string | null },
): Promise<BudgetRow | null> {
  const fields = [`status = $1`, `updated_by = $2`];
  const values: unknown[] = [status, updatedBy];

  if (approval !== undefined) {
    values.push(approval.approvedAt);
    fields.push(`approved_at = $${values.length}`);
    values.push(approval.approvedBy);
    fields.push(`approved_by = $${values.length}`);
  }

  values.push(id);
  const res = await query<BudgetRow>(
    `UPDATE budgets SET ${fields.join(", ")} WHERE id = $${values.length} AND deleted_at IS NULL
     RETURNING *`,
    values,
  );
  return res.rows[0] ?? null;
}

export async function softDelete(id: string, deletedBy: string): Promise<void> {
  await query(
    `UPDATE budgets SET deleted_at = now(), deleted_by = $1 WHERE id = $2 AND deleted_at IS NULL`,
    [deletedBy, id],
  );
}

export interface PeriodTotalRow {
  period_key: string;
  total: string; // numeric sum comes back as string from pg
}

export async function getIncomeTotalsByPeriod(budgetId: string): Promise<PeriodTotalRow[]> {
  const res = await query<PeriodTotalRow>(
    `SELECT p.period_key, SUM(p.amount) AS total
     FROM income_line_item_periods p
     JOIN income_line_items li ON li.id = p.line_item_id
     JOIN income_categories c ON c.id = li.category_id
     JOIN income_groups g ON g.id = c.group_id
     WHERE g.budget_id = $1
     GROUP BY p.period_key`,
    [budgetId],
  );
  return res.rows;
}

export async function getExpenseTotalsByPeriod(budgetId: string): Promise<PeriodTotalRow[]> {
  const res = await query<PeriodTotalRow>(
    `SELECT p.period_key, SUM(p.amount) AS total
     FROM expense_line_item_periods p
     JOIN expense_line_items li ON li.id = p.line_item_id
     JOIN expense_categories c ON c.id = li.category_id
     JOIN expense_groups g ON g.id = c.group_id
     WHERE g.budget_id = $1
     GROUP BY p.period_key`,
    [budgetId],
  );
  return res.rows;
}
