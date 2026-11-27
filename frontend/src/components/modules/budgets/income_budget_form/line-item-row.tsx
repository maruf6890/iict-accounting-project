"use client";

import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PERIODS } from "./periods";
import { PeriodCell } from "./period-cell";
import { RemoveButton } from "../remove-button";
import { isBlankLineItem } from "../describe-removal";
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
      <div className="mb-2 flex flex-wrap items-center justify-end gap-2 sm:flex-nowrap">
        <Input
          value={item.name}
          onChange={(e) => onChange({ ...item, name: e.target.value })}
          placeholder="Line item name (e.g. Admission Application Fee)"
          aria-label="Line item name"
          maxLength={300}
          className="h-8 basis-full text-sm sm:min-w-0 sm:flex-1 sm:basis-0"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          title="Duplicate row"
          aria-label={`Duplicate row: ${item.name || "Unnamed line item"}`}
          onClick={onDuplicate}
        >
          <Copy size={14} />
        </Button>
        <RemoveButton
          label="Remove row"
          itemName={item.name.trim() || "Unnamed line item"}
          blank={isBlankLineItem(item)}
          onRemove={onRemove}
        />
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
