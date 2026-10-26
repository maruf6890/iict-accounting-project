// ---------------------------------------------------------------------------
// Types for the editable Expense Budget form.
// Unlike income (count × rate/head), expense breakdowns are generic
// Quantity × Unit × Rate — this one shape covers monthly salary
// (months × rate), teacher honorarium (classes/credits × rate per semester),
// and flat allocations (leave qty/rate blank, type Amount directly).
// Values are kept as strings (raw input state); parsing happens in
// calculations.ts at read time.
// ---------------------------------------------------------------------------

export type PeriodKey = "approved" | "actual" | "revised" | "proposed";

export interface PeriodMeta {
  key: PeriodKey;
  label: string;
  sub: string;
}

export interface ExpensePeriodValue {
  batchLabel: string;
  quantity: string;
  unitLabel: string;
  rate: string;
  /** Manual fallback amount, used only when quantity/rate aren't both filled. */
  amount: string;
}

export type ExpensePeriods = Record<PeriodKey, ExpensePeriodValue>;

export type FundingSource = "Own Fund" | "Central Revenue Fund";

export const FUNDING_SOURCES: FundingSource[] = ["Own Fund", "Central Revenue Fund"];

export interface ExpenseLineItem {
  id: string;
  /** Letter or economic code shown on the printed budget; carried through saves. */
  code?: string | null;
  /** Explanatory remarks for the printed budget. */
  remarks?: string | null;
  name: string;
  fundingSource: FundingSource;
  periods: ExpensePeriods;
}

export interface ExpenseCategory {
  id: string;
  code: string;
  name: string;
  /** Printed-document column headings and remarks; carried through saves. */
  detailLabels?: Record<string, string> | null;
  remarks?: string | null;
  collapsed: boolean;
  lineItems: ExpenseLineItem[];
}

export interface ExpenseGroup {
  id: string;
  code: string;
  name: string;
  collapsed: boolean;
  categories: ExpenseCategory[];
}
 