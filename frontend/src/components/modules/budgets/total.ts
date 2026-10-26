import { PERIODS } from "./periods";
import { BudgetGroup, PeriodKey } from "./types";

interface HasPeriodsWithAmount {
  periods: Record<PeriodKey, { amount: number }>;
}

export type PeriodAmounts = Record<PeriodKey, number>;

/** Sums every line item's amount, across all sections in a group, per period. */
export function groupTotals<TItem extends HasPeriodsWithAmount>(
  group: BudgetGroup<TItem>
): PeriodAmounts {
  const totals = {} as PeriodAmounts;
  PERIODS.forEach((p) => (totals[p.key] = 0));

  group.sections.forEach((section) => {
    section.items.forEach((item) => {
      PERIODS.forEach((p) => {
        totals[p.key] += item.periods[p.key].amount;
      });
    });
  });

  return totals;
}