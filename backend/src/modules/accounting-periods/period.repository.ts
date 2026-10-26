import { query } from "@/config/db";
import type { ListPeriodsQuery } from "./period.schema";

export interface PeriodRow {
  period_id: number;
  year_name: string;
  period_start: string; // date column comes back as 'YYYY-MM-DD' string via pg
  period_end: string;
  is_closed: boolean;
  created_at: Date;
}

export async function list(
  filters: ListPeriodsQuery,
): Promise<{ rows: PeriodRow[]; total: number }> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters.isClosed !== undefined) {
    params.push(filters.isClosed);
    conditions.push(`is_closed = $${params.length}`);
  }
  if (filters.search) {
    params.push(`%${filters.search}%`);
    conditions.push(`year_name ILIKE $${params.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const countRes = await query<{ count: string }>(
    `SELECT COUNT(*) FROM accounting_periods ${where}`,
    params,
  );
  const total = Number(countRes.rows[0]?.count ?? 0);

  const limit = filters.pageSize;
  const offset = (filters.page - 1) * filters.pageSize;
  params.push(limit, offset);

  const rowsRes = await query<PeriodRow>(
    `SELECT period_id, year_name, period_start, period_end, is_closed, created_at
     FROM accounting_periods
     ${where}
     ORDER BY period_start DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );

  return { rows: rowsRes.rows, total };
}

export async function findById(id: number): Promise<PeriodRow | null> {
  const res = await query<PeriodRow>(
    `SELECT period_id, year_name, period_start, period_end, is_closed, created_at
     FROM accounting_periods WHERE period_id = $1`,
    [id],
  );
  return res.rows[0] ?? null;
}

export async function findCurrent(asOfDate?: string): Promise<PeriodRow | null> {
  const res = await query<PeriodRow>(
    `SELECT period_id, year_name, period_start, period_end, is_closed, created_at
     FROM accounting_periods
     WHERE $1::date BETWEEN period_start AND period_end
     LIMIT 1`,
    [asOfDate ?? new Date().toISOString().slice(0, 10)],
  );
  return res.rows[0] ?? null;
}

export async function findByYearName(yearName: string): Promise<{ period_id: number } | null> {
  const res = await query<{ period_id: number }>(
    `SELECT period_id FROM accounting_periods WHERE year_name = $1`,
    [yearName],
  );
  return res.rows[0] ?? null;
}

export interface InsertPeriodParams {
  yearName: string;
  periodStart: string;
  periodEnd: string;
}

export async function insert(params: InsertPeriodParams): Promise<PeriodRow> {
  const res = await query<PeriodRow>(
    `INSERT INTO accounting_periods (year_name, period_start, period_end)
     VALUES ($1, $2, $3)
     RETURNING period_id, year_name, period_start, period_end, is_closed, created_at`,
    [params.yearName, params.periodStart, params.periodEnd],
  );
  return res.rows[0];
}

export interface UpdatePeriodParams {
  yearName?: string;
  periodStart?: string;
  periodEnd?: string;
}

export async function update(id: number, params: UpdatePeriodParams): Promise<PeriodRow | null> {
  const fields: string[] = [];
  const values: unknown[] = [];

  const columnMap: Record<string, unknown> = {
    year_name: params.yearName,
    period_start: params.periodStart,
    period_end: params.periodEnd,
  };

  for (const [column, value] of Object.entries(columnMap)) {
    if (value !== undefined) {
      values.push(value);
      fields.push(`${column} = $${values.length}`);
    }
  }

  if (fields.length === 0) {
    return findById(id);
  }

  values.push(id);
  const res = await query<PeriodRow>(
    `UPDATE accounting_periods SET ${fields.join(", ")} WHERE period_id = $${values.length}
     RETURNING period_id, year_name, period_start, period_end, is_closed, created_at`,
    values,
  );
  return res.rows[0] ?? null;
}

export async function setClosed(id: number, isClosed: boolean): Promise<PeriodRow | null> {
  const res = await query<PeriodRow>(
    `UPDATE accounting_periods SET is_closed = $1 WHERE period_id = $2
     RETURNING period_id, year_name, period_start, period_end, is_closed, created_at`,
    [isClosed, id],
  );
  return res.rows[0] ?? null;
}

export async function remove(id: number): Promise<void> {
  await query(`DELETE FROM accounting_periods WHERE period_id = $1`, [id]);
}
