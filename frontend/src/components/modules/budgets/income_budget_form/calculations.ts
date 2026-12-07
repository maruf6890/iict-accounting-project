import { PERIODS } from "./periods";
import { IncomeCategory, IncomeGroup, IncomePeriodValue, PeriodKey } from "./types";

export function isComputed(pv: IncomePeriodValue): boolean {
  return pv.studentCount !== "" && pv.ratePerHead !== "";
}

export function computeAmount(pv: IncomePeriodValue): number {
  const count = parseFloat(pv.studentCount);
  const rate = parseFloat(pv.ratePerHead);
  if (!Number.isNaN(count) && !Number.isNaN(rate)) return count * rate;
  const manual = parseFloat(pv.amount);
  return Number.isNaN(manual) ? 0 : manual;
}

export function computeUniversityPayable(pv: IncomePeriodValue, amount: number): number {
  const pct = parseFloat(pv.universityPayablePercent);
  if (Number.isNaN(pct)) return 0;
  return (amount * pct) / 100;
}

export function fmt(n: number): string {
  if (!n) return "0";
  return (Math.round(n * 100) / 100).toLocaleString();
}

export type PeriodTotals = Record<PeriodKey, { amount: number; payable: number }>;

function emptyTotals(): PeriodTotals {
  const totals = {} as PeriodTotals;
  PERIODS.forEach((p) => (totals[p.key] = { amount: 0, payable: 0 }));
  return totals;
}

export function categoryTotals(category: IncomeCategory): PeriodTotals {
  const totals = emptyTotals();
  PERIODS.forEach((p) => {
    category.lineItems.forEach((li) => {
      const pv = li.periods[p.key];
      const a = computeAmount(pv);
      totals[p.key].amount += a;
      totals[p.key].payable += computeUniversityPayable(pv, a);
    });
  });
  return totals;
}

export function groupTotals(group: IncomeGroup): PeriodTotals {
  const totals = emptyTotals();
  group.categories.forEach((cat) => {
    const ct = categoryTotals(cat);
    PERIODS.forEach((p) => {
      totals[p.key].amount += ct[p.key].amount;
      totals[p.key].payable += ct[p.key].payable;
    });
  });
  return totals;
}

export function grandTotals(groups: IncomeGroup[]): PeriodTotals {
  const totals = emptyTotals();
  groups.forEach((g) => {
    const gt = groupTotals(g);
    PERIODS.forEach((p) => {
      totals[p.key].amount += gt[p.key].amount;
      totals[p.key].payable += gt[p.key].payable;
    });
  });
  return totals;
}
/** Adds the opening balance (raw input text per period) on top of the group totals. */
export function withOpeningBalance(totals: PeriodTotals, opening: Record<PeriodKey, string>): PeriodTotals {
  const next = {} as PeriodTotals;
  PERIODS.forEach((p) => {
    const extra = parseFloat(opening[p.key]);
    next[p.key] = { ...totals[p.key], amount: totals[p.key].amount + (Number.isNaN(extra) ? 0 : extra) };
  });
  return next;
}
