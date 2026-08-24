// src/lib/budget/calculations.ts
import {
  BUDGET_CATEGORIES,
  type BudgetCategory,
  type CategoryValues,
  type DetailRow,
  type HeadConfig,
  type HeadTotals,
  type SubheadConfig,
  type SubheadTotals,
  isQuantityRateEntry,
} from "@/lib/types/budget";

const DEFAULT_UNIVERSITY_SHARE_RATE = 0.2;

/**
 * A row's total for a given category:
 *  - quantity_rate: quantity x rate (the Total field is derived, this
 *    is the source of truth the form should compute towards)
 *  - lump_sum / labeled_rate: the entered total, as-is
 */
export function computeEntryTotal(
  row: DetailRow,
  category: BudgetCategory
): number {
  const entry = row.values[category];
  if (isQuantityRateEntry(entry)) {
    return entry.quantity * entry.rate;
  }
  return entry.total;
}

/** Sum of every row's total for one category, e.g. all sub-head 104 rows under "proposed" */
export function sumRowsForCategory(
  rows: DetailRow[],
  category: BudgetCategory
): number {
  return rows.reduce((sum, row) => sum + computeEntryTotal(row, category), 0);
}

export function computeSubheadTotals(
  subhead: SubheadConfig,
  rows: DetailRow[]
): SubheadTotals {
  const totals = BUDGET_CATEGORIES.reduce((acc, category) => {
    acc[category] = sumRowsForCategory(rows, category);
    return acc;
  }, {} as CategoryValues<number>);

  if (!subhead.hasUniversityShare) {
    return { subheadCode: subhead.code, totals };
  }

  const rate = subhead.universityShareRate ?? DEFAULT_UNIVERSITY_SHARE_RATE;
  const universityShare = BUDGET_CATEGORIES.reduce((acc, category) => {
    acc[category] = totals[category] * rate;
    return acc;
  }, {} as CategoryValues<number>);

  return { subheadCode: subhead.code, totals, universityShare };
}

/**
 * Rolls every sub-head under a head up into head-level totals — this is
 * what the Summary tab renders per head, per category.
 */
export function computeHeadTotals(
  head: HeadConfig,
  detailsBySubhead: Record<string, DetailRow[]>
): HeadTotals {
  const subheadTotals = head.subheads.map((subhead) =>
    computeSubheadTotals(subhead, detailsBySubhead[subhead.code] ?? [])
  );

  const totals = BUDGET_CATEGORIES.reduce((acc, category) => {
    acc[category] = subheadTotals.reduce(
      (sum, st) => sum + st.totals[category],
      0
    );
    return acc;
  }, {} as CategoryValues<number>);

  const hasAnyShare = subheadTotals.some((st) => st.universityShare);
  if (!hasAnyShare) {
    return { headCode: head.code, totals };
  }

  const universityShare = BUDGET_CATEGORIES.reduce((acc, category) => {
    acc[category] = subheadTotals.reduce(
      (sum, st) => sum + (st.universityShare?.[category] ?? 0),
      0
    );
    return acc;
  }, {} as CategoryValues<number>);

  return { headCode: head.code, totals, universityShare };
}

export function computeGrandTotal(
  heads: HeadConfig[],
  detailsBySubhead: Record<string, DetailRow[]>
): CategoryValues<number> {
  const headTotals = heads.map((head) =>
    computeHeadTotals(head, detailsBySubhead)
  );
  return BUDGET_CATEGORIES.reduce((acc, category) => {
    acc[category] = headTotals.reduce(
      (sum, ht) => sum + ht.totals[category],
      0
    );
    return acc;
  }, {} as CategoryValues<number>);
}
