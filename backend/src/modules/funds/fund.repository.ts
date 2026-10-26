import { query } from "@/config/db";
import type { ListFundsQuery } from "./fund.schema";

export interface FundRow {
  id: number;
  code: string;
  name_en: string;
  name_bn: string | null;
  description: string | null;
  is_active: boolean;
  group_count: number;
  head_count: number;
  created_at: Date;
  updated_at: Date;
}

const BASE_SELECT = `
  SELECT f.id, f.code, f.name_en, f.name_bn, f.description, f.is_active,
         (SELECT COUNT(*)::int FROM account_heads ah WHERE ah.fund_id = f.id AND ah.is_group) AS group_count,
         (SELECT COUNT(*)::int FROM account_heads ah WHERE ah.fund_id = f.id AND NOT ah.is_group) AS head_count,
         f.created_at, f.updated_at
  FROM funds f
`;

export async function findById(id: number): Promise<FundRow | null> {
  const res = await query<FundRow>(`${BASE_SELECT} WHERE f.id = $1`, [id]);
  return res.rows[0] ?? null;
}

export async function findByCode(code: string): Promise<FundRow | null> {
  const res = await query<FundRow>(`${BASE_SELECT} WHERE f.code = $1`, [code]);
  return res.rows[0] ?? null;
}

export async function list(filters: ListFundsQuery): Promise<{ rows: FundRow[]; total: number }> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters.isActive !== undefined) {
    params.push(filters.isActive);
    conditions.push(`f.is_active = $${params.length}`);
  }
  if (filters.search) {
    params.push(`%${filters.search}%`);
    const idx = params.length;
    conditions.push(`(f.code ILIKE $${idx} OR f.name_en ILIKE $${idx} OR f.name_bn ILIKE $${idx})`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const countRes = await query<{ count: string }>(`SELECT COUNT(*) FROM funds f ${where}`, params);
  const total = Number(countRes.rows[0]?.count ?? 0);

  params.push(filters.pageSize, (filters.page - 1) * filters.pageSize);
  const rowsRes = await query<FundRow>(
    `${BASE_SELECT} ${where}
     ORDER BY f.code
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );
  return { rows: rowsRes.rows, total };
}

export interface FundParams {
  code?: string;
  nameEn?: string;
  nameBn?: string | null;
  description?: string | null;
  isActive?: boolean;
}

export async function insert(params: Required<Pick<FundParams, "code" | "nameEn">> & FundParams) {
  const res = await query<{ id: number }>(
    `INSERT INTO funds (code, name_en, name_bn, description, is_active)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [params.code, params.nameEn, params.nameBn ?? null, params.description ?? null, params.isActive ?? true],
  );
  return (await findById(res.rows[0].id)) as FundRow;
}

export async function update(id: number, params: FundParams): Promise<FundRow | null> {
  const columnMap: Record<string, unknown> = {
    code: params.code,
    name_en: params.nameEn,
    name_bn: params.nameBn,
    description: params.description,
    is_active: params.isActive,
  };
  const fields: string[] = [];
  const values: unknown[] = [];
  for (const [column, value] of Object.entries(columnMap)) {
    if (value !== undefined) {
      values.push(value);
      fields.push(`${column} = $${values.length}`);
    }
  }
  if (fields.length > 0) {
    values.push(id);
    await query(`UPDATE funds SET ${fields.join(", ")} WHERE id = $${values.length}`, values);
  }
  return findById(id);
}

export async function remove(id: number): Promise<void> {
  await query("DELETE FROM funds WHERE id = $1", [id]);
}
