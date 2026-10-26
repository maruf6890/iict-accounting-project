// ---------------------------------------------------------------------------
// Converts between the backend's budget structure (numbers, nulls) and the
// shapes the screens use: the editable forms (raw string inputs) and the
// read-only detail view.
// ---------------------------------------------------------------------------

import type {
  BudgetPeriodKey,
  ExpenseGroupData,
  ExpensePeriodCell,
  IncomeGroupData,
  IncomePeriodCell,
} from "@/lib/api";
import * as incomeForm from "./income_budget_form";
import * as expenseForm from "./expenses_budget_form";
import type { BudgetGroup, ExpenseLineItem, IncomeLineItem } from "./types";

const PERIOD_KEYS: BudgetPeriodKey[] = ["approved", "actual", "revised", "proposed"];

const str = (v: number | string | null | undefined) => (v === null || v === undefined ? "" : String(v));
const numOrNull = (v: string) => {
  const n = parseFloat(v);
  return Number.isNaN(n) ? null : n;
};
const intOrNull = (v: string) => {
  const n = parseInt(v, 10);
  return Number.isNaN(n) ? null : n;
};
const textOrNull = (v: string | undefined) => (v && v.trim() ? v.trim() : null);

// --- Income form -----------------------------------------------------------

export function toIncomeForm(groups: IncomeGroupData[]): incomeForm.IncomeGroup[] {
  return groups.map((g) => ({
    id: incomeForm.nextId("grp"),
    code: g.code ?? "",
    name: g.name,
    collapsed: false,
    categories: g.categories.map((c) => ({
      id: incomeForm.nextId("cat"),
      code: c.code ?? "",
      name: c.name,
      showUniversityPayable: c.showUniversityPayable,
      detailLabels: c.detailLabels ?? null,
      collapsed: false,
      lineItems: c.lineItems.map((li) => ({
        id: incomeForm.nextId("line"),
        code: li.code ?? null,
        name: li.name,
        periods: Object.fromEntries(
          PERIOD_KEYS.map((k) => {
            const p = li.periods[k];
            return [
              k,
              {
                batchLabel: p.batchLabel ?? "",
                studentCount: str(p.count),
                ratePerHead: str(p.rate),
                amount: p.amount ? str(p.amount) : "",
                universityPayablePercent: p.universityPayablePercent === null ? "20" : str(p.universityPayablePercent),
              },
            ];
          })
        ) as incomeForm.IncomePeriods,
      })),
    })),
  }));
}

export function fromIncomeForm(groups: incomeForm.IncomeGroup[]): IncomeGroupData[] {
  return groups.map((g) => ({
    code: textOrNull(g.code),
    name: g.name.trim(),
    nameBn: null,
    categories: g.categories.map((c) => ({
      code: textOrNull(c.code),
      name: c.name.trim(),
      nameBn: null,
      showUniversityPayable: c.showUniversityPayable,
      detailLabels: c.detailLabels ?? null,
      lineItems: c.lineItems.map((li) => ({
        code: li.code ?? null,
        name: li.name.trim(),
        nameBn: null,
        periods: Object.fromEntries(
          PERIOD_KEYS.map((k): [BudgetPeriodKey, IncomePeriodCell] => {
            const pv = li.periods[k];
            const amount = incomeForm.computeAmount(pv);
            const hasValues = !!(pv.batchLabel.trim() || pv.studentCount || pv.ratePerHead || amount);
            return [
              k,
              {
                batchLabel: textOrNull(pv.batchLabel),
                count: intOrNull(pv.studentCount),
                rate: numOrNull(pv.ratePerHead),
                amount,
                allocatedAmount: null,
                // The form pre-fills 20% everywhere; only keep it on cells that hold figures.
                universityPayablePercent: hasValues ? numOrNull(pv.universityPayablePercent) : null,
              },
            ];
          })
        ) as Record<BudgetPeriodKey, IncomePeriodCell>,
      })),
    })),
  }));
}

// --- Expense form ----------------------------------------------------------

export function toExpenseForm(groups: ExpenseGroupData[]): expenseForm.ExpenseGroup[] {
  return groups.map((g) => ({
    id: expenseForm.nextId("grp"),
    code: g.code ?? "",
    name: g.name,
    collapsed: false,
    categories: g.categories.map((c) => ({
      id: expenseForm.nextId("cat"),
      code: c.code ?? "",
      name: c.name,
      detailLabels: c.detailLabels ?? null,
      remarks: c.remarks ?? null,
      collapsed: false,
      lineItems: c.lineItems.map((li) => ({
        id: expenseForm.nextId("line"),
        code: li.code ?? null,
        remarks: li.remarks ?? null,
        name: li.name,
        fundingSource: li.fundingSource,
        periods: Object.fromEntries(
          PERIOD_KEYS.map((k) => {
            const p = li.periods[k];
            return [
              k,
              {
                batchLabel: p.batchLabel ?? "",
                quantity: str(p.quantity),
                unitLabel: p.unitLabel ?? "",
                rate: str(p.rate),
                amount: p.amount ? str(p.amount) : "",
              },
            ];
          })
        ) as expenseForm.ExpensePeriods,
      })),
    })),
  }));
}

export function fromExpenseForm(groups: expenseForm.ExpenseGroup[]): ExpenseGroupData[] {
  return groups.map((g) => ({
    code: textOrNull(g.code),
    name: g.name.trim(),
    nameBn: null,
    categories: g.categories.map((c) => ({
      code: textOrNull(c.code),
      name: c.name.trim(),
      nameBn: null,
      detailLabels: c.detailLabels ?? null,
      remarks: c.remarks ?? null,
      lineItems: c.lineItems.map((li) => ({
        code: li.code ?? null,
        name: li.name.trim(),
        nameBn: null,
        remarks: li.remarks ?? null,
        fundingSource: li.fundingSource,
        periods: Object.fromEntries(
          PERIOD_KEYS.map((k): [BudgetPeriodKey, ExpensePeriodCell] => {
            const pv = li.periods[k];
            return [
              k,
              {
                batchLabel: textOrNull(pv.batchLabel),
                quantity: numOrNull(pv.quantity),
                unitLabel: textOrNull(pv.unitLabel),
                rate: numOrNull(pv.rate),
                amount: expenseForm.computeAmount(pv),
                allocatedAmount: null,
              },
            ];
          })
        ) as Record<BudgetPeriodKey, ExpensePeriodCell>,
      })),
    })),
  }));
}

/** Every group, category and line item needs a name before the backend will accept it. */
export function findUnnamed(groups: { name: string; categories: { name: string; lineItems: { name: string }[] }[] }[]): string | null {
  for (const [gi, g] of groups.entries()) {
    if (!g.name.trim()) return `Group ${gi + 1} needs a name.`;
    for (const [ci, c] of g.categories.entries()) {
      if (!c.name.trim()) return `Category ${ci + 1} in "${g.name}" needs a name.`;
      for (const [li, item] of c.lineItems.entries()) {
        if (!item.name.trim()) return `Line item ${li + 1} in "${c.name}" needs a name.`;
      }
    }
  }
  return null;
}

// --- Detail view -----------------------------------------------------------

export function toIncomeDisplay(groups: IncomeGroupData[]): BudgetGroup<IncomeLineItem>[] {
  return groups.map((g) => ({
    code: g.code ?? "",
    name: g.name,
    nameBn: g.nameBn ?? undefined,
    sections: g.categories.map((c) => ({
      code: c.code ?? "",
      name: c.name,
      nameBn: c.nameBn ?? undefined,
      items: c.lineItems.map((li) => ({
        name: li.name,
        nameBn: li.nameBn ?? undefined,
        // One percentage per line item on the read-only view: the first period that has one.
        universityPayablePct:
          PERIOD_KEYS.map((k) => li.periods[k].universityPayablePercent).find((v) => v !== null) ?? 0,
        periods: Object.fromEntries(
          PERIOD_KEYS.map((k) => {
            const p = li.periods[k];
            return [k, { batch: p.batchLabel ?? "", count: p.count, rate: p.rate, amount: p.amount }];
          })
        ) as IncomeLineItem["periods"],
      })),
    })),
  }));
}

export function toExpenseDisplay(groups: ExpenseGroupData[]): BudgetGroup<ExpenseLineItem>[] {
  return groups.map((g) => ({
    code: g.code ?? "",
    name: g.name,
    nameBn: g.nameBn ?? undefined,
    sections: g.categories.map((c) => ({
      code: c.code ?? "",
      name: c.name,
      nameBn: c.nameBn ?? undefined,
      items: c.lineItems.map((li) => ({
        name: li.name,
        nameBn: li.nameBn ?? undefined,
        fundingSource: li.fundingSource,
        periods: Object.fromEntries(
          PERIOD_KEYS.map((k) => {
            const p = li.periods[k];
            return [k, { batch: p.batchLabel ?? "", qty: p.quantity, unit: p.unitLabel ?? "", rate: p.rate, amount: p.amount }];
          })
        ) as ExpenseLineItem["periods"],
      })),
    })),
  }));
}

// --- Totals ----------------------------------------------------------------

/** Income per period with the university-payable share, as the total cards show it. */
export function incomeTotals(groups: IncomeGroupData[]): incomeForm.PeriodTotals {
  return incomeForm.grandTotals(toIncomeForm(groups));
}

/** Expenditure per period, in the same card shape (no payable share). */
export function expenseTotals(groups: ExpenseGroupData[]): incomeForm.PeriodTotals {
  const totals = expenseForm.grandTotals(toExpenseForm(groups));
  return Object.fromEntries(PERIOD_KEYS.map((k) => [k, { amount: totals[k], payable: 0 }])) as incomeForm.PeriodTotals;
}
