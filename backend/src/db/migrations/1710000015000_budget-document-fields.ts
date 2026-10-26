import type { MigrationBuilder } from "node-pg-migrate";

export const shorthands = undefined;

// Fields the printed budget document needs:
//  - detail_labels: per-category headings for the breakdown sub-columns of the
//    detailed pages (e.g. rent uses "মাস / মাসিক ভাড়ার পরিমাণ" instead of
//    "ছাত্র-ছাত্রী সংখ্যা / ভর্তি ফি এর হার"). JSON object keyed by field name;
//    missing keys fall back to the defaults.
//  - remarks: the expenditure pages' "বাখ্যামূলক মন্তব্য" (explanatory remarks) column.
//  - line item code: the item's letter (ক, খ …). Consecutive items may share
//    one letter, as the paper budget does for related rows.
export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.addColumn("income_categories", { detail_labels: { type: "jsonb" } });
  pgm.addColumns("expense_categories", {
    detail_labels: { type: "jsonb" },
    remarks: { type: "text" },
  });
  pgm.addColumns("expense_line_items", { remarks: { type: "text" }, code: { type: "text" } });
  pgm.addColumn("income_line_items", { code: { type: "text" } });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropColumn("income_line_items", "code");
  pgm.dropColumns("expense_line_items", ["remarks", "code"]);
  pgm.dropColumns("expense_categories", ["detail_labels", "remarks"]);
  pgm.dropColumn("income_categories", "detail_labels");
}
