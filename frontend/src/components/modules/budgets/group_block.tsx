"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { formatNumber } from "./format";
import { PeriodValues } from "./period-values";
import { PERIODS } from "./periods";
import { SectionBlock } from "./section-block";
import { toBnDigits } from "./bn";
import { groupTotals } from "./total";
import { BudgetGroup, ExpenseLineItem, IncomeLineItem } from "./types";

type GroupBlockProps =
  | { kind: "income"; group: BudgetGroup<IncomeLineItem>; defaultOpen?: boolean }
  | { kind: "expense"; group: BudgetGroup<ExpenseLineItem>; defaultOpen?: boolean };

export function GroupBlock(props: GroupBlockProps) {
  const { kind, group, defaultOpen = true } = props;
  const [open, setOpen] = useState(defaultOpen);
  // Both kinds share the shape that totalling needs.
  const totals = groupTotals<IncomeLineItem | ExpenseLineItem>(group as BudgetGroup<IncomeLineItem | ExpenseLineItem>);

  return (
    <div className="@container overflow-hidden rounded-2xl border border-base bg-background">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 border-b border-base bg-section px-4 py-3 text-left"
      >
        {open ? (
          <ChevronDown size={17} className="text-color-muted" />
        ) : (
          <ChevronRight size={17} className="text-color-muted" />
        )}
        <span className="font-mono text-xs text-color-muted">{toBnDigits(group.code)}</span>
        <span className="text-base font-bold text-color-base">{group.name}</span>
      </button>

      {open && (
        <div className="space-y-3 p-2 @2xl:p-4">
          {kind === "income"
            ? group.sections.map((section) => (
                <SectionBlock key={section.code} kind="income" section={section} />
              ))
            : group.sections.map((section) => (
                <SectionBlock key={section.code} kind="expense" section={section} />
              ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 border-t border-base bg-section px-3 py-2 @2xl:flex-nowrap @2xl:pr-[calc(1.75rem+1px)]">
        <span className="flex-1 text-sm font-semibold text-color-base">গ্রুপের মোট</span>
        <PeriodValues values={PERIODS.map((p) => formatNumber(totals[p.key]))} />
      </div>
    </div>
  );
}