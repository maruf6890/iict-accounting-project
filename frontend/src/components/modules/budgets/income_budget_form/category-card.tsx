"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Plus, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { categoryTotals, fmt } from "./calculations";
import { emptyLineItem } from "./factories";
import { nextId } from "./id";
import { LineItemRow } from "./line-item-row";
import { RemoveButton } from "../remove-button";
import { isBlankCategory, plural } from "../describe-removal";
import { PERIODS } from "./periods";
import { IncomeCategory, IncomeLineItem } from "./types";

interface CategoryCardProps {
  category: IncomeCategory;
  onChange: (category: IncomeCategory) => void;
  onRemove: () => void;
}

export function CategoryCard({ category, onChange, onRemove }: CategoryCardProps) {
  const totals = categoryTotals(category);
  const [showColumnEditor, setShowColumnEditor] = useState(false);

  const updateDetailLabel = (field: "batchLabel" | "count" | "rate" | "amount", value: string) => {
    const labels = { ...(category.detailLabels ?? {}) };
    const trimmed = value.trim();
    if (trimmed) labels[field] = trimmed;
    else delete labels[field];
    onChange({ ...category, detailLabels: Object.keys(labels).length ? labels : null });
  };

  const updateLineItem = (index: number, updated: IncomeLineItem) => {
    const lineItems = [...category.lineItems];
    lineItems[index] = updated;
    onChange({ ...category, lineItems });
  };

  const removeLineItem = (index: number) =>
    onChange({ ...category, lineItems: category.lineItems.filter((_, i) => i !== index) });

  const duplicateLineItem = (index: number) => {
    const copy: IncomeLineItem = { ...category.lineItems[index], id: nextId("line") };
    const lineItems = [...category.lineItems];
    lineItems.splice(index + 1, 0, copy);
    onChange({ ...category, lineItems });
  };

  const addLineItem = () =>
    onChange({ ...category, lineItems: [...category.lineItems, emptyLineItem()] });

  return (
    <div className="overflow-hidden rounded-xl border border-base bg-surface">
      <div className="flex flex-wrap items-center gap-2 border-b border-base bg-section px-2 py-2 sm:flex-nowrap sm:px-3">
        <button
          type="button"
          aria-label={`${category.collapsed ? "Expand" : "Collapse"} category ${category.name}`}
          aria-expanded={!category.collapsed}
          onClick={() => onChange({ ...category, collapsed: !category.collapsed })}
          className="text-color-muted hover:text-color-base"
        >
          {category.collapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
        </button>
        <Input
          value={category.code}
          onChange={(e) => onChange({ ...category, code: e.target.value })}
          placeholder="Code"
          aria-label="Category code"
          maxLength={20}
          className="h-8 w-14 text-center text-sm"
        />
        <Input
          value={category.name}
          onChange={(e) => onChange({ ...category, name: e.target.value })}
          placeholder="Category name (e.g. Student Fees)"
          aria-label="Category name"
          maxLength={300}
          className="order-last h-8 basis-full border-base bg-surface text-sm font-semibold shadow-none sm:order-none sm:min-w-0 sm:flex-1 sm:basis-0 sm:border-none sm:bg-transparent sm:focus-visible:ring-0"
        />
        <label className="ml-auto flex items-center gap-1.5 text-xs text-color-muted sm:ml-0">
          <Switch
            checked={category.showUniversityPayable}
            onCheckedChange={(checked) =>
              onChange({ ...category, showUniversityPayable: checked })
            }
          />
          univ. payable col
        </label>
        <RemoveButton
          label="Remove category"
          itemName={category.name.trim() || "Unnamed category"}
          contents={`its ${plural(category.lineItems.length, "line item")}`}
          blank={isBlankCategory(category)}
          onRemove={onRemove}
        />
      </div>

      {!category.collapsed && (
        <div className="space-y-2 p-2 sm:p-3">
          <div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowColumnEditor((visible) => !visible)}
              aria-expanded={showColumnEditor}
            >
              <Settings2 size={14} /> Customize PDF column names
            </Button>
            {showColumnEditor && (
              <div className="mt-2 grid gap-2 rounded-lg border border-base bg-section p-3 sm:grid-cols-4">
                {([
                  ["batchLabel", "ব্যাচ/কোর্স"],
                  ["count", "ছাত্র-ছাত্রী সংখ্যা"],
                  ["rate", "ভর্তি ফি এর হার"],
                  ["amount", "টাকার পরিমাণ"],
                ] as const).map(([field, defaultLabel]) => (
                  <label key={field} className="text-xs text-color-muted">
                    <span>PDF column name</span>
                    <Input
                      value={category.detailLabels?.[field] ?? ""}
                      onChange={(e) => updateDetailLabel(field, e.target.value)}
                      placeholder={`Default: ${defaultLabel}`}
                      aria-label={`PDF column name for ${defaultLabel}`}
                      maxLength={120}
                      className="mt-1 h-8 bg-surface text-sm"
                    />
                  </label>
                ))}
              </div>
            )}
          </div>
          {category.lineItems.map((item, i) => (
            <LineItemRow
              key={item.id}
              item={item}
              showUniversityPayable={category.showUniversityPayable}
              onChange={(u) => updateLineItem(i, u)}
              onRemove={() => removeLineItem(i)}
              onDuplicate={() => duplicateLineItem(i)}
            />
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addLineItem}>
            <Plus size={14} /> Add line item
          </Button>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-t border-base bg-section px-3 py-2">
        {PERIODS.map((p) => (
          <div key={p.key} className="min-w-[190px] flex-1 text-right text-sm">
            <span className="text-color-muted">Subtotal </span>
            <span className="font-semibold text-color-base">{fmt(totals[p.key].amount)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
