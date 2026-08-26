"use client";

import { Copy, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PERIODS } from "./periods";
import { PeriodCell } from "./period-cell";
import { ExpenseLineItem, FUNDING_SOURCES } from "./types";

interface LineItemRowProps {
  item: ExpenseLineItem;
  onChange: (item: ExpenseLineItem) => void;
  onRemove: () => void;
  onDuplicate: () => void;
}

export function LineItemRow({ item, onChange, onRemove, onDuplicate }: LineItemRowProps) {
  return (
    <div className="rounded-lg border border-base bg-surface p-3">
      <div className="mb-2 flex items-center gap-2">
        <Input
          value={item.name}
          onChange={(e) => onChange({ ...item, name: e.target.value })}
          placeholder="Line item name (e.g. Teachers' Remuneration)"
          className="h-8 text-sm"
        />
        <Select
          value={item.fundingSource}
          onValueChange={(v) => onChange({ ...item, fundingSource: v as ExpenseLineItem["fundingSource"] })}
        >
          <SelectTrigger className="h-8 w-44 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FUNDING_SOURCES.map((source) => (
              <SelectItem key={source} value={source}>
                {source}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          title="Duplicate row"
          onClick={onDuplicate}
        >
          <Copy size={14} />
        </Button>
        <Button type="button" variant="ghost" size="icon" title="Remove row" onClick={onRemove}>
          <Trash2 size={14} className="text-destructive" />
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <PeriodCell
            key={p.key}
            value={item.periods[p.key]}
            onChange={(pv) =>
              onChange({ ...item, periods: { ...item.periods, [p.key]: pv } })
            }
          />
        ))}
      </div>
    </div>
  );
}
