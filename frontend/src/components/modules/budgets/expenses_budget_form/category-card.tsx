"use client";

import { useState } from "react";

import { ChevronDown, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BnTextInput } from "../bn-input";
import { formatBn } from "../bn";
import { categoryTotals } from "./calculations";
import { emptyLineItem } from "./factories";
import { nextId } from "./id";
import { LineItemRow } from "./line-item-row";
import { RemoveButton } from "../remove-button";
import { ColumnHeadingsPanel, ColumnHeadingsToggle, EXPENSE_HEADING_FIELDS } from "../column-headings";
import { AccountHeadPicker, headDisplayName } from "../account-head-picker";
import { isBlankCategory, plural } from "../describe-removal";
import { PERIODS } from "./periods";
import { ExpenseCategory, ExpenseLineItem } from "./types";

interface CategoryCardProps {
  category: ExpenseCategory;
  onChange: (category: ExpenseCategory) => void;
  onRemove: () => void;
}

export function CategoryCard({ category, onChange, onRemove }: CategoryCardProps) {
  const totals = categoryTotals(category);
  const [headingsOpen, setHeadingsOpen] = useState(false);

  const updateLineItem = (index: number, updated: ExpenseLineItem) => {
    const lineItems = [...category.lineItems];
    lineItems[index] = updated;
    onChange({ ...category, lineItems });
  };

  const removeLineItem = (index: number) =>
    onChange({ ...category, lineItems: category.lineItems.filter((_, i) => i !== index) });

  const duplicateLineItem = (index: number) => {
    const copy: ExpenseLineItem = { ...category.lineItems[index], id: nextId("line") };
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
        <BnTextInput
          value={category.code}
          onChange={(code) => onChange({ ...category, code })}
          placeholder="Code"
          aria-label="Category code"
          maxLength={20}
          className="h-8 w-20 text-center text-sm"
        />
        <AccountHeadPicker
          type="expense"
          value={category.name}
          onChange={(name) => onChange({ ...category, name })}
          // Picking an account head fills in its code and name.
          onSelect={(head) =>
            onChange({
              ...category,
              code: head.code ?? "",
              name: headDisplayName(head),
              // The head's standard column headings, when it has any.
              ...(head.detailLabels ? { detailLabels: head.detailLabels } : {}),
            })
          }
          placeholder="Category name: type to search account heads (e.g. Capital Expenditure)"
          className="order-last h-8 basis-full border-base bg-surface text-sm font-semibold shadow-none sm:order-none sm:min-w-0 sm:flex-1 sm:basis-0"
        />
        <span className="ml-auto sm:hidden" />
        <ColumnHeadingsToggle
          labels={category.detailLabels}
          open={headingsOpen}
          onToggle={() => setHeadingsOpen((o) => !o)}
        />
        <RemoveButton
          label="Remove category"
          itemName={category.name.trim() || "Unnamed category"}
          contents={`its ${plural(category.lineItems.length, "line item")}`}
          blank={isBlankCategory(category)}
          onRemove={onRemove}
        />
      </div>

      {headingsOpen && (
        <ColumnHeadingsPanel
          fields={EXPENSE_HEADING_FIELDS}
          labels={category.detailLabels}
          onChange={(detailLabels) => onChange({ ...category, detailLabels })}
        />
      )}

      {!category.collapsed && (
        <div className="space-y-2 p-2 sm:p-3">
          {category.lineItems.map((item, i) => (
            <LineItemRow
              key={item.id}
              item={item}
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
            <span className="text-color-muted">উপমোট </span>
            <span className="font-semibold text-color-base">{formatBn(totals[p.key])}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
