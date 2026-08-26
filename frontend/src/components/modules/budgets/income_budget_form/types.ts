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
  name: string;
  periods: IncomePeriods;
}

export interface IncomeCategory {
  id: string;
  code: string;
  name: string;
  showUniversityPayable: boolean;
  collapsed: boolean;
  lineItems: IncomeLineItem[];
}
