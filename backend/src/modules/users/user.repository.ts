import { pool, query } from "@/config/db";
import type { ListUsersQuery } from "./user.schema";

export interface UserRow {
  id: string;
  first_name: string;
  last_name: string;
  job_title: string;
  email: string;
  phone: string;
  role: string;
  is_active: boolean;
  profile_photo_url: string | null;
  signature_url: string | null;
  created_at: Date;
  updated_at: Date;
}

export async function listUsers(
  filters: ListUsersQuery,
): Promise<{ rows: UserRow[]; total: number }> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters.role) {
    params.push(filters.role);
    conditions.push(`role = $${params.length}`);
  }
  if (filters.isActive !== undefined) {
    params.push(filters.isActive);
    conditions.push(`is_active = $${params.length}`);
  }
  if (filters.search) {
    params.push(`%${filters.search}%`);
    const idx = params.length;
    conditions.push(
      `(first_name ILIKE $${idx} OR last_name ILIKE $${idx} OR email ILIKE $${idx})`,
    );
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const countRes = await query<{ count: string }>(
    `SELECT COUNT(*) FROM users ${where}`,
    params,
  );
  const total = Number(countRes.rows[0]?.count ?? 0);

  const limit = filters.pageSize;
  const offset = (filters.page - 1) * filters.pageSize;
  params.push(limit, offset);

  const rowsRes = await query<UserRow>(
    `SELECT id, first_name, last_name, job_title, email, phone, role, is_active,
            profile_photo_url, signature_url, created_at, updated_at
     FROM users
     ${where}
     ORDER BY created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );

  return { rows: rowsRes.rows, total };
}

export async function findById(id: string): Promise<UserRow | null> {
  const res = await query<UserRow>(
    `SELECT id, first_name, last_name, job_title, email, phone, role, is_active,
            profile_photo_url, signature_url, created_at, updated_at
     FROM users WHERE id = $1`,
    [id],
  );
  return res.rows[0] ?? null;
}

export async function findByEmail(email: string): Promise<{ id: string } | null> {
  const res = await query<{ id: string }>(`SELECT id FROM users WHERE lower(email) = lower($1)`, [
    email,
  ]);
  return res.rows[0] ?? null;
}

export interface InsertUserParams {
  firstName: string;
  lastName: string;
  jobTitle: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: string;
}

export async function insertUser(params: InsertUserParams): Promise<UserRow> {
  const res = await query<UserRow>(
    `INSERT INTO users (first_name, last_name, job_title, email, phone, password_hash, role, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7, true)
     RETURNING id, first_name, last_name, job_title, email, phone, role, is_active,
               profile_photo_url, signature_url, created_at, updated_at`,
    [
      params.firstName,
      params.lastName,
      params.jobTitle,
      params.email,
      params.phone,
      params.passwordHash,
      params.role,
    ],
  );
  return res.rows[0];
}

export interface UpdateUserParams {
  email?: string;
  passwordHash?: string;
  firstName?: string;
  lastName?: string;
  jobTitle?: string;
  phone?: string;
  role?: string;
  isActive?: boolean;
  profilePhotoUrl?: string | null;
  signatureUrl?: string | null;
}

export async function updateUser(id: string, params: UpdateUserParams): Promise<UserRow | null> {
  const fields: string[] = [];
  const values: unknown[] = [];

  const columnMap: Record<string, unknown> = {
    email: params.email,
    password_hash: params.passwordHash,
    first_name: params.firstName,
    last_name: params.lastName,
    job_title: params.jobTitle,
    phone: params.phone,
    role: params.role,
    is_active: params.isActive,
    profile_photo_url: params.profilePhotoUrl,
    signature_url: params.signatureUrl,
  };

  // undefined = leave unchanged; null is written (e.g. removing a photo).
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
  const res = await query<UserRow>(
    `UPDATE users SET ${fields.join(", ")} WHERE id = $${values.length}
     RETURNING id, first_name, last_name, job_title, email, phone, role, is_active,
               profile_photo_url, signature_url, created_at, updated_at`,
    values,
  );
  return res.rows[0] ?? null;
}

export async function softDeactivate(id: string): Promise<void> {
  await pool.query(`UPDATE users SET is_active = false WHERE id = $1`, [id]);
}
