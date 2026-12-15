"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { PERIODS } from "./periods";
import { BudgetSection, ExpenseLineItem, IncomeLineItem } from "./types";
import { LineItemDetail } from "./line-item-detail";
import { BN_PERIOD_LABEL, toBnDigits } from "./bn";

type SectionBlockProps =
  | { kind: "income"; section: BudgetSection<IncomeLineItem>; defaultOpen?: boolean }
  | { kind: "expense"; section: BudgetSection<ExpenseLineItem>; defaultOpen?: boolean };

export function SectionBlock(props: SectionBlockProps) {
  const { kind, section, defaultOpen = true } = props;
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="overflow-hidden rounded-lg border border-base bg-surface">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 bg-section px-3 py-2 text-left"
      >
        {open ? (
          <ChevronDown size={15} className="text-color-muted" />
        ) : (
          <ChevronRight size={15} className="text-color-muted" />
        )}
        <span className="font-mono text-xs text-color-muted">{toBnDigits(section.code)}</span>
        <span className="text-sm font-semibold text-color-base">{section.name} </span>
        <span className="ml-auto hidden shrink-0 gap-3 @2xl:flex">
          {PERIODS.map((p) => (
            <span
              key={p.key}
              className="w-20 text-right text-[11px] text-color-muted"
            >
              {BN_PERIOD_LABEL[p.key]}
            </span>
          ))}
        </span>
      </button>

      {open && (
        <div>
          {kind === "income"
            ? section.items.map((item, i) => (
                <LineItemDetail key={`${section.code}-${i}`} kind="income" item={item} />
              ))
            : section.items.map((item, i) => (
                <LineItemDetail key={`${section.code}-${i}`} kind="expense" item={item} />
              ))}
        </div>
      )}
    </div>
  );
}
