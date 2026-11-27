"use client";

import { ChevronDown, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CategoryCard } from "./category-card";
import { RemoveButton } from "../remove-button";
import { isBlankCategory, plural } from "../describe-removal";
import { fmt, groupTotals } from "./calculations";
import { emptyCategory } from "./factories";
import { PERIODS } from "./periods";
import { ExpenseCategory, ExpenseGroup } from "./types";

interface GroupCardProps {
  group: ExpenseGroup;
  onChange: (group: ExpenseGroup) => void;
  onRemove: () => void;
}

export function GroupCard({ group, onChange, onRemove }: GroupCardProps) {
  const totals = groupTotals(group);

  const updateCategory = (index: number, updated: ExpenseCategory) => {
    const categories = [...group.categories];
    categories[index] = updated;
    onChange({ ...group, categories });
  };

  const removeCategory = (index: number) =>
    onChange({ ...group, categories: group.categories.filter((_, i) => i !== index) });

  const addCategory = () =>
    onChange({ ...group, categories: [...group.categories, emptyCategory()] });

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-base bg-background">
      <div className="flex flex-wrap items-center gap-2 border-b-2 border-base bg-section px-3 py-3 sm:flex-nowrap sm:px-4">
        <button
          type="button"
          aria-label={`${group.collapsed ? "Expand" : "Collapse"} group ${group.name}`}
          aria-expanded={!group.collapsed}
          onClick={() => onChange({ ...group, collapsed: !group.collapsed })}
          className="text-color-muted hover:text-color-base"
        >
          {group.collapsed ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
        </button>
        <Input
          value={group.code}
          onChange={(e) => onChange({ ...group, code: e.target.value })}
          placeholder="Code"
          aria-label="Group code"
          maxLength={20}
          className="h-8 w-20 text-center text-sm font-semibold"
        />
        <Input
          value={group.name}
          onChange={(e) => onChange({ ...group, name: e.target.value })}
          placeholder="Group name (e.g. General Expenditure)"
          aria-label="Group name"
          maxLength={300}
          className="order-last h-9 basis-full border-base bg-surface text-base font-bold shadow-none sm:order-none sm:min-w-0 sm:flex-1 sm:basis-0 sm:border-none sm:bg-transparent sm:focus-visible:ring-0"
        />
        <span className="ml-auto sm:hidden" />
        <RemoveButton
          label="Remove group"
          itemName={group.name.trim() || "Unnamed group"}
          contents={`its ${plural(group.categories.length, "category", "categories")} (${plural(
            group.categories.reduce((n, c) => n + c.lineItems.length, 0),
            "line item"
          )})`}
          blank={!group.code.trim() && !group.name.trim() && group.categories.every(isBlankCategory)}
          iconSize={16}
          onRemove={onRemove}
        />
      </div>

      {!group.collapsed && (
        <div className="space-y-3 p-2 sm:p-4">
          {group.categories.map((cat, i) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              onChange={(u) => updateCategory(i, u)}
              onRemove={() => removeCategory(i)}
            />
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addCategory}>
            <Plus size={14} /> Add category
          </Button>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-t-2 border-base bg-section px-4 py-2">
        {PERIODS.map((p) => (
          <div key={p.key} className="min-w-[190px] flex-1 text-right text-sm">
            <span className="text-color-muted">Group total </span>
            <span className="font-semibold text-color-base">{fmt(totals[p.key])}</span>
          </div>
        ))}
      </div>
    </div>
  );
}