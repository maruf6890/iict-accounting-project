import { query } from "@/config/db";
import type { ListAccountHeadsQuery } from "./account-head.schema";

export interface AccountHeadRow {
  id: string;
  fund_id: number;
  fund_code: string;
  fund_name_en: string;
  code: string | null;
  name_en: string;
  name_bn: string | null;
  account_type_id: number;
  account_type_code: string;
  parent_id: string | null;
  group_code: string | null;
  group_name_en: string | null;
  is_group: boolean;
  is_active: boolean;
  sort_order: number;
  detail_labels: Record<string, string> | null;
  created_at: Date;
  updated_at: Date;
}

const BASE_SELECT = `
  SELECT ah.id, ah.fund_id, f.code AS fund_code, f.name_en AS fund_name_en,
         ah.code, ah.name_en, ah.name_bn, ah.account_type_id,
         at.code AS account_type_code, ah.parent_id,
         p.code AS group_code, p.name_en AS group_name_en,
         ah.is_group, ah.is_active, ah.sort_order, ah.detail_labels,
         ah.created_at, ah.updated_at
  FROM account_heads ah
  JOIN account_types at ON at.id = ah.account_type_id
  JOIN funds f ON f.id = ah.fund_id
  LEFT JOIN account_heads p ON p.id = ah.parent_id
`;

export async function getAccountTypeId(code: string): Promise<number | null> {
  const res = await query<{ id: number }>("SELECT id FROM account_types WHERE code = $1", [code]);
  return res.rows[0]?.id ?? null;
}

export async function findById(id: string): Promise<AccountHeadRow | null> {
  const res = await query<AccountHeadRow>(`${BASE_SELECT} WHERE ah.id = $1`, [id]);
  return res.rows[0] ?? null;
}

export async function findByCode(fundId: number, code: string): Promise<{ id: string } | null> {
  const res = await query<{ id: string }>(
    "SELECT id FROM account_heads WHERE fund_id = $1 AND code = $2",
    [fundId, code],
  );
  return res.rows[0] ?? null;
}

export async function list(
  filters: ListAccountHeadsQuery,
): Promise<{ rows: AccountHeadRow[]; total: number }> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters.fundId !== undefined) {
    params.push(filters.fundId);
    conditions.push(`ah.fund_id = $${params.length}`);
  }
  if (filters.fundCode) {
    params.push(filters.fundCode);
    conditions.push(`f.code = $${params.length}`);
  }
  if (filters.accountType) {
    params.push(filters.accountType);
    conditions.push(`at.code = $${params.length}`);
  }
  if (filters.isGroup !== undefined) {
    params.push(filters.isGroup);
    conditions.push(`ah.is_group = $${params.length}`);
  }
  if (filters.updatedSince) {
    params.push(filters.updatedSince);
    conditions.push(`ah.updated_at > $${params.length}`);
  }
  if (filters.parentId !== undefined) {
    if (filters.parentId === null) {
      conditions.push(`ah.parent_id IS NULL`);
    } else {
      params.push(filters.parentId);
      conditions.push(`ah.parent_id = $${params.length}`);
    }
  }
  if (filters.isActive !== undefined) {
    params.push(filters.isActive);
    conditions.push(`ah.is_active = $${params.length}`);
  }
  if (filters.search) {
    params.push(`%${filters.search}%`);
    const idx = params.length;
    conditions.push(`(ah.name_en ILIKE $${idx} OR ah.name_bn ILIKE $${idx} OR ah.code ILIKE $${idx})`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const countRes = await query<{ count: string }>(
    `SELECT COUNT(*) FROM account_heads ah
     JOIN account_types at ON at.id = ah.account_type_id
     JOIN funds f ON f.id = ah.fund_id
     ${where}`,
    params,
  );
  const total = Number(countRes.rows[0]?.count ?? 0);

  const limit = filters.pageSize;
  const offset = (filters.page - 1) * filters.pageSize;
  params.push(limit, offset);

  const rowsRes = await query<AccountHeadRow>(
    `${BASE_SELECT} ${where}
     ORDER BY ah.sort_order, ah.name_en
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );

  return { rows: rowsRes.rows, total };
}

export interface AccountHeadTreeRow {
  id: string;
  fund_id: number;
  code: string | null;
  name_en: string;
  name_bn: string | null;
  account_type_id: number;
  parent_id: string | null;
  is_group: boolean;
  sort_order: number;
  depth: number;
  path: string;
}

/** Uses the account_heads_tree recursive view (active heads only). */
export async function fetchTree(filters: {
  fundId?: number;
  accountType?: string;
}): Promise<AccountHeadTreeRow[]> {
  const params: unknown[] = [];
  const conditions: string[] = [];
  if (filters.fundId !== undefined) {
    params.push(filters.fundId);
    conditions.push(`fund_id = $${params.length}`);
  }
  if (filters.accountType) {
    params.push(filters.accountType);
    conditions.push(`account_type_id = (SELECT id FROM account_types WHERE code = $${params.length})`);
  }
  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const res = await query<AccountHeadTreeRow>(
    `SELECT id, fund_id, code, name_en, name_bn, account_type_id, parent_id, is_group,
            sort_order, depth, path
     FROM account_heads_tree ${where}
     ORDER BY path`,
    params,
  );
  return res.rows;
}

export interface InsertAccountHeadParams {
  fundId: number;
  code: string | null;
  nameEn: string;
  nameBn: string | null;
  accountTypeId: number;
  parentId: string | null;
  isGroup: boolean;
  sortOrder: number;
  isActive: boolean;
}

export async function insert(params: InsertAccountHeadParams): Promise<AccountHeadRow> {
  const res = await query<{ id: string }>(
    `INSERT INTO account_heads
       (fund_id, code, name_en, name_bn, account_type_id, parent_id, is_group, sort_order, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id`,
    [
      params.fundId,
      params.code,
      params.nameEn,
      params.nameBn,
      params.accountTypeId,
      params.parentId,
      params.isGroup,
      params.sortOrder,
      params.isActive,
    ],
  );
  const created = await findById(res.rows[0].id);
  // findById cannot return null right after insert
  return created as AccountHeadRow;
}

export interface UpdateAccountHeadParams {
  code?: string | null;
  nameEn?: string;
  nameBn?: string | null;
  accountTypeId?: number;
  parentId?: string | null;
  isGroup?: boolean;
  sortOrder?: number;
  isActive?: boolean;
  detailLabels?: Record<string, string> | null;
}

export async function update(
  id: string,
  params: UpdateAccountHeadParams,
): Promise<AccountHeadRow | null> {
  const fields: string[] = [];
  const values: unknown[] = [];

  const columnMap: Record<string, unknown> = {
    code: params.code,
    name_en: params.nameEn,
    name_bn: params.nameBn,
    account_type_id: params.accountTypeId,
    parent_id: params.parentId,
    is_group: params.isGroup,
    sort_order: params.sortOrder,
    is_active: params.isActive,
    detail_labels:
      params.detailLabels === undefined || params.detailLabels === null
        ? params.detailLabels
        : JSON.stringify(params.detailLabels),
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
  await query(`UPDATE account_heads SET ${fields.join(", ")} WHERE id = $${values.length}`, values);
  return findById(id);
}

export async function hasChildren(id: string): Promise<boolean> {
  const res = await query<{ exists: boolean }>(
    "SELECT EXISTS(SELECT 1 FROM account_heads WHERE parent_id = $1) AS exists",
    [id],
  );
  return res.rows[0]?.exists ?? false;
}

export async function isReferencedByLineItems(id: string): Promise<boolean> {
  const res = await query<{ exists: boolean }>(
    `SELECT EXISTS(
       SELECT 1 FROM income_line_items WHERE account_head_id = $1
       UNION ALL
       SELECT 1 FROM expense_line_items WHERE account_head_id = $1
     ) AS exists`,
    [id],
  );
  return res.rows[0]?.exists ?? false;
}

export async function remove(id: string): Promise<void> {
  await query("DELETE FROM account_heads WHERE id = $1", [id]);
}
