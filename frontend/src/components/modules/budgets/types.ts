// ---------------------------------------------------------------------------
// Shared types for the Budget Detail Breakdown component.
// Two line-item shapes because income breakdowns are count × rate/head
// (+ a university-payable %), while expense breakdowns are qty × unit × rate
// (+ a funding source tag) — same PeriodKey columns for both.
// ---------------------------------------------------------------------------

export type PeriodKey = "approved" | "actual" | "revised" | "proposed";

export interface PeriodMeta {
  key: PeriodKey;
  label: string;
  sub: string;
}

export interface IncomePeriodDetail {
  batch: string;
  count: number | null;
  rate: number | null;
  amount: number;
}

export interface ExpensePeriodDetail {
  batch: string;
  qty: number | null;
  unit: string;
  rate: number | null;
  amount: number;
}

export type IncomePeriods = Record<PeriodKey, IncomePeriodDetail>;
export type ExpensePeriods = Record<PeriodKey, ExpensePeriodDetail>;

export interface IncomeLineItem {
  name: string;
  nameBn?: string;
  universityPayablePct: number;
  periods: IncomePeriods;
}

export type FundingSource = "Own Fund" | "Central Revenue Fund";

export interface ExpenseLineItem {
  name: string;
  nameBn?: string;
  fundingSource: FundingSource;
  periods: ExpensePeriods;
}

export interface BudgetSection<TItem> {
  /** Category code, e.g. "ক", "খ" — kept as free text so it isn't locked to Bangla numerals. */
  code: string;
  name: string;
  nameBn?: string;
  items: TItem[];
}

export interface BudgetGroup<TItem> {
  /** Group code, e.g. "A" — separate numbering track from category codes. */
  code: string;
  name: string;
  nameBn?: string;
  sections: BudgetSection<TItem>[];
}

export type BudgetKind = "income" | "expense";