import { randomBytes } from "node:crypto";
import { ApiError } from "@/utils/ApiError";
import * as repo from "./api-key.repository";
import type { ApiKeyRow } from "./api-key.repository";

function toDto(row: ApiKeyRow) {
  return {
    id: row.id,
    name: row.name,
    keyPrefix: row.key_prefix,
    isActive: row.is_active,
    createdBy: row.created_by_name,
    lastUsedAt: row.last_used_at?.toISOString() ?? null,
    revokedAt: row.revoked_at?.toISOString() ?? null,
    createdAt: row.created_at.toISOString(),
  };
}

export async function listApiKeys() {
  return (await repo.list()).map(toDto);
}

export async function createApiKey(name: string, createdBy: string) {
  const key = `iict_${randomBytes(32).toString("hex")}`;
  const row = await repo.insert({
    name,
    keyPrefix: key.slice(0, 11),
    keyHash: repo.hashApiKey(key),
    createdBy,
  });
  // The plaintext key is only ever returned here; the database keeps the hash.
  return { ...toDto(row), key };
}

export async function revokeApiKey(id: string): Promise<void> {
  const existing = await repo.findById(id);
  if (!existing) throw ApiError.notFound("API key not found");
  await repo.revoke(id);
}
