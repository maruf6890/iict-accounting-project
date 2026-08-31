"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PERIODS } from "./periods";
import { ExpenseLineItem, IncomeLineItem } from "./types";
import { IncomeDetailCell } from "./income-detail-cell";
import { ExpenseDetailCell } from "./expense-detail-cell";
import { formatNumber } from "./format";

type LineItemDetailProps =
  | { kind: "income"; item: IncomeLineItem }
  | { kind: "expense"; item: ExpenseLineItem };

export function LineItemDetail(props: LineItemDetailProps) {
  const { kind, item } = props;
  const [open, setOpen] = useState(false);

  return (
    <div className="border-t border-base">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-section"
      >
        {open ? (
          <ChevronDown size={14} className="shrink-0 text-color-muted" />
        ) : (
          <ChevronRight size={14} className="shrink-0 text-color-muted" />
        )}
        <span className="flex-1 truncate text-sm text-color-base">{item.name} ({item.nameBn})</span>
        {kind === "expense" && (
          <Badge variant="secondary" className="text-[10px] font-normal">
            {item.fundingSource}
          </Badge>
        )}
        <div className="flex gap-3">
          {PERIODS.map((p) => (
            <span
              key={p.key}
              className="w-16 shrink-0 text-right text-xs font-medium tabular-nums text-color-base"
            >
              {formatNumber(item.periods[p.key].amount)}
            </span>
          ))}
        </div>
      </button>

      {open && (
        <div className="flex flex-wrap gap-2 bg-section px-3 pb-3 pl-9 pt-2">
          {PERIODS.map((p) => (
            <div key={p.key} className="min-w-[170px] flex-1">
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-color-muted">
                {p.label} <span className="font-normal normal-case">· {p.sub}</span>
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
