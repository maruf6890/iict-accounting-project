// ---------------------------------------------------------------------------
// Types for the editable Income Budget form.
// Values are kept as strings (raw input state) rather than numbers so empty
// inputs, partial typing, and "—" placeholders behave naturally; parsing
// happens in calculations.ts at read time.
// ---------------------------------------------------------------------------

export type PeriodKey = "approved" | "actual" | "revised" | "proposed";

export interface PeriodMeta {
  key: PeriodKey;
  label: string;
  sub: string;
}

export interface IncomePeriodValue {
  batchLabel: string;
  studentCount: string;
  ratePerHead: string;
  /** Manual fallback amount, used only when studentCount/ratePerHead aren't both filled. */
  amount: string;
  universityPayablePercent: string;
}

export type IncomePeriods = Record<PeriodKey, IncomePeriodValue>;

export interface IncomeLineItem {
  id: string;
  /** Letter or economic code shown on the printed budget; carried through saves. */
  code?: string | null;
  name: string;
  periods: IncomePeriods;
}

export interface IncomeCategory {
  id: string;
  code: string;
  name: string;
  showUniversityPayable: boolean;
  /** Printed-document column headings; carried through saves. */
  detailLabels?: Record<string, string> | null;
  collapsed: boolean;
  lineItems: IncomeLineItem[];
}
export interface IncomeGroup {
  id: string;
  code: string;
  name: string;
  collapsed: boolean;
  categories: IncomeCategory[];
}
 