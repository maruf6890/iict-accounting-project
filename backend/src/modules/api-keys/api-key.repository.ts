import { createHash } from "node:crypto";
import { query } from "@/config/db";

export interface ApiKeyRow {
  id: string;
  name: string;
  key_prefix: string;
  is_active: boolean;
  created_by: string | null;
  created_by_name: string | null;
  last_used_at: Date | null;
  revoked_at: Date | null;
  created_at: Date;
}

// Keys are random 32-byte secrets, so a plain SHA-256 is enough; argon2
// would make every API request pay a deliberately slow hash.
export function hashApiKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

const BASE_SELECT = `
  SELECT k.id, k.name, k.key_prefix, k.is_active, k.created_by,
         NULLIF(TRIM(u.first_name || ' ' || u.last_name), '') AS created_by_name,
         k.last_used_at, k.revoked_at, k.created_at
  FROM api_keys k
  LEFT JOIN users u ON u.id = k.created_by
`;

export async function list(): Promise<ApiKeyRow[]> {
  const res = await query<ApiKeyRow>(`${BASE_SELECT} ORDER BY k.created_at DESC`);
  return res.rows;
}

export async function findById(id: string): Promise<ApiKeyRow | null> {
  const res = await query<ApiKeyRow>(`${BASE_SELECT} WHERE k.id = $1`, [id]);
  return res.rows[0] ?? null;
}

export async function insert(params: {
  name: string;
  keyPrefix: string;
  keyHash: string;
  createdBy: string;
}): Promise<ApiKeyRow> {
  const res = await query<{ id: string }>(
    `INSERT INTO api_keys (name, key_prefix, key_hash, created_by)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    [params.name, params.keyPrefix, params.keyHash, params.createdBy],
  );
  return (await findById(res.rows[0].id)) as ApiKeyRow;
}

export async function revoke(id: string): Promise<void> {
  await query("UPDATE api_keys SET is_active = false, revoked_at = now() WHERE id = $1", [id]);
}

/** Looks up an active key by its plaintext value and records the use. */
export async function findActiveApiKey(key: string): Promise<{ id: string; name: string } | null> {
  const res = await query<{ id: string; name: string }>(
    `UPDATE api_keys SET last_used_at = now()
     WHERE key_hash = $1 AND is_active
     RETURNING id, name`,
    [hashApiKey(key)],
  );
  return res.rows[0] ?? null;
}
