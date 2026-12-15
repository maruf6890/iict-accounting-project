"use client";

import type { PeriodTotals } from "./income_budget_form/calculations";
import { BN_PERIOD_LABEL, formatBn as fmt, toBnDigits } from "./bn";
import { PERIODS } from "./periods";
import { usePeriodSubs } from "./period-years";
import type { PeriodKey } from "./types";

interface BudgetSummaryPanelProps {
  /** Income per period, including the surplus brought forward. */
  incomeTotals: PeriodTotals;
  expenseTotals: PeriodTotals;
  /** The surplus brought forward, listed on its own line when there is one. */
  opening?: { label: string; amounts: Partial<Record<PeriodKey, number>> } | null;
}

type Row = { label: string; values: Record<PeriodKey, number>; strong?: boolean; signed?: boolean };

/**
 * Income against expenditure for each period, with the same lines the printed
 * summary ends with: surplus or deficit, and the total expenditure allocation.
 */
export function BudgetSummaryPanel({ incomeTotals, expenseTotals, opening }: BudgetSummaryPanelProps) {
  const subs = usePeriodSubs(true);
  const by = (fn: (k: PeriodKey) => number) =>
    Object.fromEntries(PERIODS.map((p) => [p.key, fn(p.key)])) as Record<PeriodKey, number>;

  const income = by((k) => incomeTotals[k].amount);
  const expense = by((k) => expenseTotals[k].amount);
  const surplus = by((k) => income[k] - expense[k]);
  const allocation = by((k) => expense[k] + surplus[k]);

  const rows: Row[] = [
    ...(opening ? [{ label: `${opening.label} (আয়ের অন্তর্ভুক্ত)`, values: by((k) => opening.amounts[k] ?? 0) }] : []),
    { label: "মোট আয়", values: income, strong: true },
    { label: "মোট ব্যয়", values: expense, strong: true },
    { label: "(+) উদ্বৃত্ত / (−) ঘাটতি", values: surplus, strong: true, signed: true },
    { label: "মোট ব্যয় বরাদ্দ", values: allocation, strong: true },
  ];

  return (
    <div className="overflow-x-auto rounded-2xl border border-base bg-background">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="bg-section text-left text-xs text-color-muted">
            <th className="px-4 py-2 font-medium" />
            {PERIODS.map((p) => (
              <th key={p.key} className="px-3 py-2 text-right font-medium">
                {BN_PERIOD_LABEL[p.key]}
                <div className="text-[10px] normal-case opacity-70">{toBnDigits(subs?.[p.key] ?? p.sub)}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-t border-base">
              <td className={`px-4 py-2 ${row.strong ? "font-semibold text-color-base" : "text-color-muted"}`}>{row.label}</td>
              {PERIODS.map((p) => {
                const value = row.values[p.key];
                const deficit = row.signed && value < 0;
                return (
                  <td
                    key={p.key}
                    className={`px-3 py-2 text-right tabular-nums ${row.strong ? "font-semibold" : ""} ${
                      deficit ? "text-destructive" : "text-color-base"
                    }`}
                  >
                    {deficit ? `(${fmt(Math.abs(value))})` : fmt(value)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
