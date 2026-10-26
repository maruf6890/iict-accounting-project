import { PERIODS } from "./periods";
import { ExpenseCategory, ExpenseGroup, ExpensePeriodValue, PeriodKey } from "./types";

export function isComputed(pv: ExpensePeriodValue): boolean {
  return pv.quantity !== "" && pv.rate !== "";
}

export function computeAmount(pv: ExpensePeriodValue): number {
  const qty = parseFloat(pv.quantity);
  const rate = parseFloat(pv.rate);
  if (!Number.isNaN(qty) && !Number.isNaN(rate)) return qty * rate;
  const manual = parseFloat(pv.amount);
  return Number.isNaN(manual) ? 0 : manual;
}

export function fmt(n: number): string {
  if (!n) return "0";
  return (Math.round(n * 100) / 100).toLocaleString();
}

export type PeriodTotals = Record<PeriodKey, number>;

function emptyTotals(): PeriodTotals {
  const totals = {} as PeriodTotals;
  PERIODS.forEach((p) => (totals[p.key] = 0));
  return totals;
}

export function categoryTotals(category: ExpenseCategory): PeriodTotals {
  const totals = emptyTotals();
  PERIODS.forEach((p) => {
    category.lineItems.forEach((li) => {
      totals[p.key] += computeAmount(li.periods[p.key]);
    });
  });
  return totals;
}

export function groupTotals(group: ExpenseGroup): PeriodTotals {
  const totals = emptyTotals();
  group.categories.forEach((cat) => {
    const ct = categoryTotals(cat);
    PERIODS.forEach((p) => (totals[p.key] += ct[p.key]));
  });
  return totals;
}

export function grandTotals(groups: ExpenseGroup[]): PeriodTotals {
  const totals = emptyTotals();
  groups.forEach((g) => {
    const gt = groupTotals(g);
    PERIODS.forEach((p) => (totals[p.key] += gt[p.key]));
  });
  return totals;
}