import { query } from "@/config/db";
import type { ListBankAccountsQuery } from "./banking.schema";

/** Builds "col = $n" SET clauses from a column→value map, skipping undefined values. */
async function updateRow(table: string, id: number, columns: Record<string, unknown>): Promise<void> {
  const fields: string[] = [];
  const values: unknown[] = [];
  for (const [column, value] of Object.entries(columns)) {
    if (value !== undefined) {
      values.push(value);
      fields.push(`${column} = $${values.length}`);
    }
  }
  if (fields.length === 0) return;
  values.push(id);
  await query(`UPDATE ${table} SET ${fields.join(", ")} WHERE id = $${values.length}`, values);
}

// --- Banks ---

export interface BankRow {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
  branch_count: number;
  created_at: Date;
  updated_at: Date;
}

const BANK_SELECT = `
  SELECT b.id, b.code, b.name, b.is_active,
         (SELECT COUNT(*)::int FROM bank_branches br WHERE br.bank_id = b.id) AS branch_count,
         b.created_at, b.updated_at
  FROM banks b
`;

export async function listBanks(): Promise<BankRow[]> {
  return (await query<BankRow>(`${BANK_SELECT} ORDER BY b.name`)).rows;
}

export async function findBank(id: number): Promise<BankRow | null> {
  return (await query<BankRow>(`${BANK_SELECT} WHERE b.id = $1`, [id])).rows[0] ?? null;
}

export async function findBankByCode(code: string): Promise<{ id: number } | null> {
  return (await query<{ id: number }>("SELECT id FROM banks WHERE code = $1", [code])).rows[0] ?? null;
}

export async function insertBank(p: { code: string; name: string; isActive: boolean }): Promise<BankRow> {
  const res = await query<{ id: number }>(
    "INSERT INTO banks (code, name, is_active) VALUES ($1, $2, $3) RETURNING id",
    [p.code, p.name, p.isActive],
  );
  return (await findBank(res.rows[0].id)) as BankRow;
}

export async function updateBank(id: number, p: { code?: string; name?: string; isActive?: boolean }) {
  await updateRow("banks", id, { code: p.code, name: p.name, is_active: p.isActive });
  return findBank(id);
}

export async function deleteBank(id: number): Promise<void> {
  await query("DELETE FROM banks WHERE id = $1", [id]);
}

// --- Branches ---

export interface BranchRow {
  id: number;
  bank_id: number;
  name: string;
  address: string | null;
  contact: string | null;
  email: string | null;
  is_active: boolean;
  account_count: number;
  created_at: Date;
  updated_at: Date;
}

const BRANCH_SELECT = `
  SELECT br.id, br.bank_id, br.name, br.address, br.contact, br.email, br.is_active,
         (SELECT COUNT(*)::int FROM bank_accounts ba WHERE ba.branch_id = br.id) AS account_count,
         br.created_at, br.updated_at
  FROM bank_branches br
`;

export async function listBranches(bankId?: number): Promise<BranchRow[]> {
  const res = bankId
    ? await query<BranchRow>(`${BRANCH_SELECT} WHERE br.bank_id = $1 ORDER BY br.name`, [bankId])
    : await query<BranchRow>(`${BRANCH_SELECT} ORDER BY br.name`);
  return res.rows;
}

export async function findBranch(id: number): Promise<BranchRow | null> {
  return (await query<BranchRow>(`${BRANCH_SELECT} WHERE br.id = $1`, [id])).rows[0] ?? null;
}

export interface BranchParams {
  name?: string;
  address?: string | null;
  contact?: string | null;
  email?: string | null;
  isActive?: boolean;
}

export async function insertBranch(bankId: number, p: Required<Pick<BranchParams, "name">> & BranchParams) {
  const res = await query<{ id: number }>(
    `INSERT INTO bank_branches (bank_id, name, address, contact, email, is_active)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [bankId, p.name, p.address ?? null, p.contact ?? null, p.email || null, p.isActive ?? true],
  );
  return (await findBranch(res.rows[0].id)) as BranchRow;
}

export async function updateBranch(id: number, p: BranchParams) {
  await updateRow("bank_branches", id, {
    name: p.name,
    address: p.address,
    contact: p.contact,
    email: p.email === "" ? null : p.email,
    is_active: p.isActive,
  });
  return findBranch(id);
}

export async function deleteBranch(id: number): Promise<void> {
  await query("DELETE FROM bank_branches WHERE id = $1", [id]);
}

// --- Bank accounts ---

export interface BankAccountRow {
  id: number;
  branch_id: number;
  branch_name: string;
  bank_id: number;
  bank_code: string;
  bank_name: string;
  fund_id: number;
  fund_code: string;
  fund_name_en: string;
  account_head_id: string;
  account_head_code: string | null;
  account_head_name_en: string;
  account_name: string;
  account_number: string;
  description: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

const ACCOUNT_SELECT = `
  SELECT ba.id, ba.branch_id, br.name AS branch_name,
         b.id AS bank_id, b.code AS bank_code, b.name AS bank_name,
         ba.fund_id, f.code AS fund_code, f.name_en AS fund_name_en,
         ba.account_head_id, ah.code AS account_head_code, ah.name_en AS account_head_name_en,
         ba.account_name, ba.account_number, ba.description, ba.is_active,
         ba.created_at, ba.updated_at
  FROM bank_accounts ba
  JOIN bank_branches br ON br.id = ba.branch_id
  JOIN banks b ON b.id = br.bank_id
  JOIN funds f ON f.id = ba.fund_id
  JOIN account_heads ah ON ah.id = ba.account_head_id
`;

export async function listBankAccounts(filters: ListBankAccountsQuery): Promise<BankAccountRow[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];
  const add = (sql: string, value: unknown) => {
    params.push(value);
    conditions.push(sql.replace("?", `$${params.length}`));
  };
  if (filters.branchId !== undefined) add("ba.branch_id = ?", filters.branchId);
  if (filters.bankId !== undefined) add("b.id = ?", filters.bankId);
  if (filters.fundId !== undefined) add("ba.fund_id = ?", filters.fundId);
  if (filters.fundCode) add("f.code = ?", filters.fundCode);
  if (filters.isActive !== undefined) add("ba.is_active = ?", filters.isActive);
  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  return (await query<BankAccountRow>(`${ACCOUNT_SELECT} ${where} ORDER BY ba.account_name`, params)).rows;
}

export async function findBankAccount(id: number): Promise<BankAccountRow | null> {
  return (await query<BankAccountRow>(`${ACCOUNT_SELECT} WHERE ba.id = $1`, [id])).rows[0] ?? null;
}

export async function findBankAccountByNumber(branchId: number, accountNumber: string) {
  const res = await query<{ id: number }>(
    "SELECT id FROM bank_accounts WHERE branch_id = $1 AND account_number = $2",
    [branchId, accountNumber],
  );
  return res.rows[0] ?? null;
}

export interface BankAccountParams {
  branchId?: number;
  fundId?: number;
  accountHeadId?: string;
  accountName?: string;
  accountNumber?: string;
  description?: string | null;
  isActive?: boolean;
}

export async function insertBankAccount(p: Required<Omit<BankAccountParams, "description" | "isActive">> & BankAccountParams) {
  const res = await query<{ id: number }>(
    `INSERT INTO bank_accounts
       (branch_id, fund_id, account_head_id, account_name, account_number, description, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [p.branchId, p.fundId, p.accountHeadId, p.accountName, p.accountNumber, p.description ?? null, p.isActive ?? true],
  );
  return (await findBankAccount(res.rows[0].id)) as BankAccountRow;
}

export async function updateBankAccount(id: number, p: BankAccountParams) {
  await updateRow("bank_accounts", id, {
    branch_id: p.branchId,
    fund_id: p.fundId,
    account_head_id: p.accountHeadId,
    account_name: p.accountName,
    account_number: p.accountNumber,
    description: p.description,
    is_active: p.isActive,
  });
  return findBankAccount(id);
}

export async function deleteBankAccount(id: number): Promise<void> {
  await query("DELETE FROM bank_accounts WHERE id = $1", [id]);
}
