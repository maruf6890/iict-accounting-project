import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

// The original paper ledgers show two figures per period column:
// "মোট টাকা" (total) and "বরাদ্দ টাকা" (allocated). Our schema only had
// `amount` (the total) — this adds the allocated figure alongside it.
export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.addColumn("income_line_item_periods", {
    allocated_amount: { type: "numeric(14,2)" },
  });
  pgm.addColumn("expense_line_item_periods", {
    allocated_amount: { type: "numeric(14,2)" },
  });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropColumn("expense_line_item_periods", "allocated_amount");
  pgm.dropColumn("income_line_item_periods", "allocated_amount");
}
