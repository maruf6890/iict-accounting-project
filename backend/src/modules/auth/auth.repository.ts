import crypto from "node:crypto";
import { query } from "@/config/db";

export interface UserRecord {
  id: string;
  first_name: string;
  last_name: string;
  job_title: string;
  email: string;
  phone: string;
  password_hash: string;
  role: string;
  is_active: boolean;
  profile_photo_url: string | null;
  signature_url: string | null;
}

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const res = await query<UserRecord>(
    `SELECT id, first_name, last_name, job_title, email, phone, password_hash, role, is_active,
            profile_photo_url, signature_url
     FROM users WHERE lower(email) = lower($1)`,
    [email],
  );
  return res.rows[0] ?? null;
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  const res = await query<UserRecord>(
    `SELECT id, first_name, last_name, job_title, email, phone, password_hash, role, is_active,
            profile_photo_url, signature_url
     FROM users WHERE id = $1`,
    [id],
  );
  return res.rows[0] ?? null;
}

export async function getUserPermissionCodes(userId: string): Promise<string[]> {
  const res = await query<{ code: string }>(
    `SELECT p.code FROM user_permissions up
     JOIN permissions p ON p.id = up.permission_id
     WHERE up.user_id = $1`,
    [userId],
  );
  return res.rows.map((r) => r.code);
}

/** Refresh tokens are stored only as a SHA-256 hash, never in plaintext. */
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function createSession(params: {
  id: string;
  userId: string;
  refreshToken: string;
  expiresAt: Date;
  deviceLabel?: string;
  ipAddress?: string;
  userAgent?: string;
}): Promise<void> {
  await query(
    `INSERT INTO user_sessions (id, user_id, refresh_token_hash, device_label, ip_address, user_agent, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      params.id,
      params.userId,
      hashToken(params.refreshToken),
      params.deviceLabel ?? null,
      params.ipAddress ?? null,
      params.userAgent ?? null,
      params.expiresAt,
    ],
  );
}

export interface SessionRecord {
  id: string;
  user_id: string;
  expires_at: Date;
  revoked_at: Date | null;
}

export async function findActiveSessionByToken(
  sessionId: string,
  refreshToken: string,
): Promise<SessionRecord | null> {
  const res = await query<SessionRecord>(
    `SELECT id, user_id, expires_at, revoked_at FROM user_sessions
     WHERE id = $1 AND refresh_token_hash = $2`,
    [sessionId, hashToken(refreshToken)],
  );
  return res.rows[0] ?? null;
}

export async function revokeSession(sessionId: string): Promise<void> {
  await query(`UPDATE user_sessions SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL`, [
    sessionId,
  ]);
}

export async function revokeAllUserSessions(userId: string): Promise<void> {
  await query(
    `UPDATE user_sessions SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL`,
    [userId],
  );
  // Also invalidates access tokens already handed out (see requireAuth).
  await query(`UPDATE users SET sessions_revoked_at = now() WHERE id = $1`, [userId]);
}

export async function updatePasswordHash(userId: string, passwordHash: string): Promise<void> {
  await query(`UPDATE users SET password_hash = $1 WHERE id = $2`, [passwordHash, userId]);
}

export async function recordActivity(userId: string, action: string, detail?: string): Promise<void> {
  await query(`INSERT INTO user_activities (user_id, action, detail) VALUES ($1, $2, $3)`, [
    userId,
    action,
    detail ?? null,
  ]);
}

/** Current active flag, role and permission codes, checked on every authenticated request. */
export async function findCurrentAccess(
  userId: string,
): Promise<{ isActive: boolean; role: string; permissions: string[]; sessionsRevokedAt: Date | null } | null> {
  const res = await query<{
    is_active: boolean;
    role: string;
    permissions: string[];
    sessions_revoked_at: Date | null;
  }>(
    `SELECT u.is_active, u.role, u.sessions_revoked_at,
            COALESCE(array_agg(p.code ORDER BY p.id) FILTER (WHERE p.code IS NOT NULL), '{}') AS permissions
     FROM users u
     LEFT JOIN user_permissions up ON up.user_id = u.id
     LEFT JOIN permissions p ON p.id = up.permission_id
     WHERE u.id = $1
     GROUP BY u.id`,
    [userId],
  );
  const row = res.rows[0];
  return row
    ? {
        isActive: row.is_active,
        role: row.role,
        permissions: row.permissions,
        sessionsRevokedAt: row.sessions_revoked_at,
      }
    : null;
}

export async function listActivity(
  userId: string,
  limit: number,
): Promise<{ id: string; action: string; detail: string | null; created_at: Date }[]> {
  const res = await query<{ id: string; action: string; detail: string | null; created_at: Date }>(
    `SELECT id, action, detail, created_at FROM user_activities
     WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`,
    [userId, limit],
  );
  return res.rows;
}
