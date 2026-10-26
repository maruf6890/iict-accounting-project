import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createExtension("btree_gist", { ifNotExists: true });

  pgm.createTable("accounting_periods", {
    period_id: "id", // shorthand: integer identity primary key
    year_name: { type: "text", notNull: true },
    period_start: { type: "date", notNull: true },
    // NOTE: fixed a typo from the original spec ("NOT NULLl" + missing comma)
    period_end: { type: "date", notNull: true },
    is_closed: { type: "boolean", notNull: true, default: false },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });

  pgm.addConstraint("accounting_periods", "accounting_periods_year_name_unique", "UNIQUE (year_name)");
  pgm.addConstraint(
    "accounting_periods",
    "accounting_periods_valid_range",
    "CHECK (period_end > period_start)",
  );
  pgm.sql(`
    ALTER TABLE accounting_periods
      ADD CONSTRAINT accounting_periods_no_overlap
      EXCLUDE USING gist (daterange(period_start, period_end, '[]') WITH &&);
  `);

  pgm.createIndex("accounting_periods", "is_closed", { name: "accounting_periods_is_closed_idx" });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("accounting_periods");
  pgm.dropExtension("btree_gist", { ifExists: true });
}
