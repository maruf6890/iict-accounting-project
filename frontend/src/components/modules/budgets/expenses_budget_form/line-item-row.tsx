"use client";

import { Copy } from "lucide-react";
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
import { RemoveButton } from "../remove-button";
import { isBlankLineItem } from "../describe-removal";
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
      <div className="mb-2 flex flex-wrap items-center justify-end gap-2 sm:flex-nowrap">
        <Input
          value={item.name}
          onChange={(e) => onChange({ ...item, name: e.target.value })}
          placeholder="Line item name (e.g. Teachers' Remuneration)"
          aria-label="Line item name"
          maxLength={300}
          className="h-8 basis-full text-sm sm:min-w-0 sm:flex-1 sm:basis-0"
        />
        <Select
          value={item.fundingSource}
          onValueChange={(v) => onChange({ ...item, fundingSource: v as ExpenseLineItem["fundingSource"] })}
        >
          <SelectTrigger aria-label="Funding source" className="mr-auto h-8 w-44 text-sm sm:mr-0">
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
            onChange={(pv) =>
              onChange({ ...item, periods: { ...item.periods, [p.key]: pv } })
            }
          />
        ))}
      </div>
    </div>
  );
}
