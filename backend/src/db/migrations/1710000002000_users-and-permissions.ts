import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("permissions", {
    id: { type: "smallint", primaryKey: true },
    code: { type: "text", notNull: true, unique: true },
    label: { type: "text", notNull: true },
    description: { type: "text" },
  });

  pgm.sql(`
    INSERT INTO permissions (id, code, label, description) VALUES
      (1, 'audit_log',          'Audit Log',            'View the system''s audit trail'),
      (2, 'manage_user',        'Manage Users',          'Create, edit, and remove accounts'),
      (3, 'edit_budget',        'Edit Budget',           'Create and modify budget line items'),
      (4, 'audit_budget_bills', 'Audit Budget & Bills',  'Review and approve budget entries and bills');
  `);

  pgm.createTable("users", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    first_name: { type: "text", notNull: true },
    last_name: { type: "text", notNull: true },
    job_title: { type: "text", notNull: true },
    email: { type: "text", notNull: true },
    phone: { type: "text", notNull: true },
    password_hash: { type: "text", notNull: true },
    role: {
      type: "text",
      notNull: true,
      check: "role IN ('director', 'officer', 'accountant', 'teacher', 'guest')",
    },
    profile_photo_url: { type: "text" },
    signature_url: { type: "text" },
    is_active: { type: "boolean", notNull: true, default: true },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
    updated_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });

  pgm.addConstraint("users", "users_email_unique", "UNIQUE (email)");

  pgm.createTrigger("users", "users_set_updated_at", {
    when: "BEFORE",
    operation: "UPDATE",
    level: "ROW",
    function: "set_updated_at",
  });

  pgm.createTable("user_permissions", {
    user_id: {
      type: "uuid",
      notNull: true,
      references: "users",
      onDelete: "CASCADE",
    },
    permission_id: {
      type: "smallint",
      notNull: true,
      references: "permissions",
      onDelete: "CASCADE",
    },
  });

  pgm.addConstraint("user_permissions", "user_permissions_pkey", {
    primaryKey: ["user_id", "permission_id"],
  });

  pgm.createIndex("user_permissions", "permission_id", {
    name: "user_permissions_permission_id_idx",
  });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("user_permissions");
  pgm.dropTable("users");
  pgm.dropTable("permissions");
}
