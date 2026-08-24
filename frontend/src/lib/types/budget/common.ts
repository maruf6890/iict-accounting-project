// src/types/budget/common.ts
// Shared types used by both Income and Expense budget domains.

export type BudgetModule = "income" | "expense";

/**
 * The four comparison columns every budget document tracks.
 * "proposed" is the only column built from live Head -> Sub-head detail
 * entry; the other three are entered the same way (same row shape) but
 * represent prior-year reference figures, per the source workbook.
 */
export const BUDGET_CATEGORIES = [
  "approved",
  "actual",
  "revised",
  "proposed",
] as const;

export type BudgetCategory = (typeof BUDGET_CATEGORIES)[number];

export const BUDGET_CATEGORY_LABELS: Record<BudgetCategory, string> = {
  approved: "Approved budget/অনুমোদিত বাজেট",
  actual: "Actual/প্রকৃত আয়/ব্যয়",
  revised: "Revised budget/সংশোধিত বাজেট",
  proposed: "Proposed main budget/প্রস্তাবিত মূল বাজেট ",
};

export function getBudgetCategoryLabels(financialYear?: string): Record<BudgetCategory, string> {
  if (!financialYear) {
    return BUDGET_CATEGORY_LABELS;
  }
  const match = financialYear.match(/^(\d{4})-(\d{4})$/);
  if (!match) {
    return BUDGET_CATEGORY_LABELS;
  }

  const [_, startYearStr, endYearStr] = match;
  const startYear = parseInt(startYearStr, 10);
  const endYear = parseInt(endYearStr, 10);

  const nextStartYear = startYear + 1;
  const nextEndYear = endYear + 1;

  const toBn = (str: string) => {
    const bn = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
    return str
      .split("")
      .map((c) => bn[parseInt(c, 10)] ?? c)
      .join("");
  };

  const currentBn = `${toBn(startYearStr)}-${toBn(endYearStr)}`;
  const nextBn = `${toBn(String(nextStartYear))}-${toBn(String(nextEndYear))}`;

  const currentEn = `${startYear}-${endYear}`;
  const nextEn = `${nextStartYear}-${nextEndYear}`;

  return {
    approved: `Approved budget /অনুমোদিত বাজেট (${currentBn})`,
    actual: `Actual /প্রকৃত আয়/ব্যয় (${currentBn})`,
    revised: `Revised budget/সংশোধিত বাজেট (${currentBn})`,
    proposed: `Proposed main budget /প্রস্তাবিত মূল বাজেট (${nextBn})`,
  };
}

export type BudgetStatus = "draft" | "finalized";

/**
 * Every sub-head reduces to one of three calculation shapes:
 *  - quantity_rate: quantity x rate = total (batch/student/rate,
 *    month/rent, credit/rate, meeting/rate, etc. are all this shape,
 *    they only differ in field labels)
 *  - lump_sum: a directly entered total, no quantity/rate math
 *  - labeled_rate: a rate + total column pair with no quantity and no
 *    stated formula (e.g. admission exam expenses, entertainment) —
 *    the rate is recorded for reference but the total is entered
 *    directly, not computed
 */
export type SubheadCalculationType =
  | "quantity_rate"
  | "lump_sum"
  | "labeled_rate";

export interface SubheadConfig {
  code: string;
  name: string;
  nameBn?: string;
  calculationType: SubheadCalculationType;
  /**
   * How subsections work for this sub-head:
   *  - "none": no breakdown at all — one direct value per category,
   *    entered straight (e.g. fines & penalties, bank interest)
   *  - "predefined": a fixed, closed list of named subsections given in
   *    the source data (e.g. PGD / Web development / Masters / DCA) —
   *    all rows exist up front, the user fills values in, doesn't
   *    type or invent subsection names
   *  - "freeform": the source only gives illustrative examples ("e.g.",
   *    "etc.") rather than an exhaustive list — free-text rows, added
   *    as needed, until the real list is confirmed
   */
  subsectionMode: "none" | "predefined" | "freeform";
  /** Only present when subsectionMode is "predefined" */
  predefinedSubsections?: string[];
  /** Only present when calculationType is "quantity_rate" */
  quantityLabel?: string;
  /** Present when calculationType is "quantity_rate" or "labeled_rate" */
  rateLabel?: string;
  /** Income sub-heads carry a university share; expense sub-heads don't */
  hasUniversityShare: boolean;
  /** Defaults to 0.2 (20%) when hasUniversityShare is true */
  universityShareRate?: number;
  notes?: string;
}

export interface HeadConfig {
  code: string;
  name: string;
  nameBn?: string;
  subheads: SubheadConfig[];
}

export interface QuantityRateEntry {
  batchLabel: string;
  quantity: number;
  rate: number;
  total: number;
}

export interface LumpSumEntry {
  description?: string;
  total: number;
}

export interface LabeledRateEntry {
  rate: number;
  total: number;
}

export type CategoryEntry = QuantityRateEntry | LumpSumEntry | LabeledRateEntry;

export function isQuantityRateEntry(
  entry: CategoryEntry
): entry is QuantityRateEntry {
  return "quantity" in entry;
}

export function isLabeledRateEntry(
  entry: CategoryEntry
): entry is LabeledRateEntry {
  return "rate" in entry && !("quantity" in entry);
}

export type CategoryValues<T> = Record<BudgetCategory, T>;

export interface QuantityRateRow {
  id: string;
  subsectionLabel: string;
  values: CategoryValues<QuantityRateEntry>;
}

export interface LumpSumRow {
  id: string;
  subsectionLabel: string;
  values: CategoryValues<LumpSumEntry>;
}

export interface LabeledRateRow {
  id: string;
  subsectionLabel: string;
  values: CategoryValues<LabeledRateEntry>;
}

export type DetailRow = QuantityRateRow | LumpSumRow | LabeledRateRow;

export function isQuantityRateRow(row: DetailRow): row is QuantityRateRow {
  return isQuantityRateEntry(row.values.proposed);
}

export function isLabeledRateRow(row: DetailRow): row is LabeledRateRow {
  return isLabeledRateEntry(row.values.proposed);
}

/** Computed, not stored: sub-head total + university share per category */
export interface SubheadTotals {
  subheadCode: string;
  totals: CategoryValues<number>;
  universityShare?: CategoryValues<number>;
}

/** Computed, not stored: head total = sum of its sub-head totals */
export interface HeadTotals {
  headCode: string;
  totals: CategoryValues<number>;
  universityShare?: CategoryValues<number>;
}

/**
 * A financial-year budget document. `details` holds the live rows keyed
 * by sub-head code; heads/sub-heads themselves come from the static
 * config (income-heads.config.ts / expense-heads.config.ts), not here.
 */
export interface BudgetDocument {
  id: string;
  module: BudgetModule;
  title: string;
  /** e.g. "2026-2027" — the Proposed Main Budget year this document is for */
  financialYear: string;
  status: BudgetStatus;
  createdAt: string;
  updatedAt: string;
  details: Record<string, DetailRow[]>;
}

/** Shape used by the list page cards */
export interface BudgetListItem {
  id: string;
  module: BudgetModule;
  title: string;
  financialYear: string;
  status: BudgetStatus;
  updatedAt: string;
}
