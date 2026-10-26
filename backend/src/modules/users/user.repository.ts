import type { PoolClient } from "pg";
import { pool, query, withTransaction } from "@/config/db";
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

export async function getPermissionCodes(userId: string): Promise<string[]> {
  const res = await query<{ code: string }>(
    `SELECT p.code FROM user_permissions up
     JOIN permissions p ON p.id = up.permission_id
     WHERE up.user_id = $1
     ORDER BY p.id`,
    [userId],
  );
  return res.rows.map((r) => r.code);
}

/** Permission codes for many users in one query (avoids one query per row in lists). */
export async function getPermissionCodesForUsers(userIds: string[]): Promise<Map<string, string[]>> {
  const map = new Map<string, string[]>(userIds.map((id) => [id, []]));
  if (userIds.length === 0) return map;
  const res = await query<{ user_id: string; code: string }>(
    `SELECT up.user_id, p.code FROM user_permissions up
     JOIN permissions p ON p.id = up.permission_id
     WHERE up.user_id = ANY($1::uuid[])
     ORDER BY p.id`,
    [userIds],
  );
  for (const row of res.rows) map.get(row.user_id)?.push(row.code);
  return map;
}

export async function countActiveDirectors(): Promise<number> {
  const res = await query<{ count: string }>(
    `SELECT COUNT(*) FROM users WHERE role = 'director' AND is_active`,
  );
  return Number(res.rows[0]?.count ?? 0);
}

export interface InsertUserParams {
  firstName: string;
  lastName: string;
  jobTitle: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: string;
  permissionCodes: string[];
}

export async function insertUser(params: InsertUserParams): Promise<UserRow> {
  return withTransaction(async (client: PoolClient) => {
    const res = await client.query<UserRow>(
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

    const user = res.rows[0];

    if (params.permissionCodes.length > 0) {
      await client.query(
        `INSERT INTO user_permissions (user_id, permission_id)
         SELECT $1, id FROM permissions WHERE code = ANY($2::text[])`,
        [user.id, params.permissionCodes],
      );
    }

    return user;
  });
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

export async function setPermissions(userId: string, permissionCodes: string[]): Promise<void> {
  await withTransaction(async (client) => {
    await client.query(`DELETE FROM user_permissions WHERE user_id = $1`, [userId]);
    if (permissionCodes.length > 0) {
      await client.query(
        `INSERT INTO user_permissions (user_id, permission_id)
         SELECT $1, id FROM permissions WHERE code = ANY($2::text[])`,
        [userId, permissionCodes],
      );
    }
  });
}

export async function softDeactivate(id: string): Promise<void> {
  await pool.query(`UPDATE users SET is_active = false WHERE id = $1`, [id]);
}
