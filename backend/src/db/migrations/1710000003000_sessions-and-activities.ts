import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("user_activities", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    user_id: { type: "uuid", notNull: true, references: "users", onDelete: "CASCADE" },
    action: { type: "text", notNull: true },
    detail: { type: "text" },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });

  pgm.createIndex("user_activities", "user_id", { name: "user_activities_user_id_idx" });
  pgm.createIndex("user_activities", [{ name: "created_at", sort: "DESC" }], {
    name: "user_activities_created_at_idx",
  });

  pgm.createTable("user_sessions", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    user_id: { type: "uuid", notNull: true, references: "users", onDelete: "CASCADE" },
    refresh_token_hash: { type: "text", notNull: true, unique: true },
    device_label: { type: "text" },
    ip_address: { type: "inet" },
    user_agent: { type: "text" },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
    last_active_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
    expires_at: { type: "timestamptz", notNull: true },
    revoked_at: { type: "timestamptz" },
  });

  pgm.createIndex("user_sessions", "user_id", { name: "user_sessions_user_id_idx" });
  pgm.createIndex("user_sessions", "expires_at", { name: "user_sessions_expires_at_idx" });
  pgm.createIndex("user_sessions", "user_id", {
    name: "user_sessions_active_idx",
    where: "revoked_at IS NULL",
  });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("user_sessions");
  pgm.dropTable("user_activities");
}
