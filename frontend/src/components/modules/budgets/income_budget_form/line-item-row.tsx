"use client";

import { Copy, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PERIODS } from "./periods";
import { PeriodCell } from "./period-cell";
import { IncomeLineItem } from "./types";

interface LineItemRowProps {
  item: IncomeLineItem;
  showUniversityPayable: boolean;
  onChange: (item: IncomeLineItem) => void;
  onRemove: () => void;
  onDuplicate: () => void;
}

export function LineItemRow({
  item,
  showUniversityPayable,
  onChange,
  onRemove,
  onDuplicate,
}: LineItemRowProps) {
  return (
    <div className="rounded-lg border border-base bg-surface p-3">
      <div className="mb-2 flex items-center gap-2">
        <Input
          value={item.name}
          onChange={(e) => onChange({ ...item, name: e.target.value })}
          placeholder="Line item name (e.g. Admission Application Fee)"
          className="h-8 text-sm"
        />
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
            showUniversityPayable={showUniversityPayable}
            onChange={(pv) =>
              onChange({ ...item, periods: { ...item.periods, [p.key]: pv } })
            }
          />
        ))}
      </div>
    </div>
  );
}
