"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { PERIODS } from "./periods";
import { usePeriodSubs } from "./period-years";
import { ExpenseLineItem, IncomeLineItem } from "./types";
import { IncomeDetailCell } from "./income-detail-cell";
import { ExpenseDetailCell } from "./expense-detail-cell";
import { formatNumber } from "./format";
import { PeriodValues } from "./period-values";
import { BN_PERIOD_LABEL, toBnDigits } from "./bn";

type LineItemDetailProps =
  | { kind: "income"; item: IncomeLineItem }
  | { kind: "expense"; item: ExpenseLineItem };

export function LineItemDetail(props: LineItemDetailProps) {
  const { kind, item } = props;
  const [open, setOpen] = useState(false);
  const subs = usePeriodSubs(true);

  return (
    <div className="border-t border-base">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full flex-wrap items-start gap-x-2 gap-y-1.5 px-3 py-2 text-left hover:bg-section @2xl:flex-nowrap @2xl:items-center"
      >
        {open ? (
          <ChevronDown size={14} className="mt-0.5 shrink-0 text-color-muted @2xl:mt-0" />
        ) : (
          <ChevronRight size={14} className="mt-0.5 shrink-0 text-color-muted @2xl:mt-0" />
        )}
        <span className="min-w-0 flex-1 break-words text-sm text-color-base">
          {item.name}
          {item.nameBn ? ` (${item.nameBn})` : ""}
        </span>
        <PeriodValues values={PERIODS.map((p) => formatNumber(item.periods[p.key].amount))} />
      </button>

      {open && (
        <div className="flex flex-wrap gap-2 bg-section px-3 pb-3 pl-9 pt-2">
          {PERIODS.map((p) => (
            <div key={p.key} className="min-w-[170px] flex-1">
              <div className="mb-1 text-[11px] font-semibold text-color-muted">
                {BN_PERIOD_LABEL[p.key]} <span className="font-normal normal-case">· {toBnDigits(subs?.[p.key] ?? p.sub)}</span>
              </div>
              {kind === "income" ? (
                <IncomeDetailCell
                  detail={item.periods[p.key]}
                  universityPayablePct={item.universityPayablePct}
                />
              ) : (
                <ExpenseDetailCell detail={item.periods[p.key]} />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
