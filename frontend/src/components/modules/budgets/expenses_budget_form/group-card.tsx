"use client";

import { ChevronDown, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BnTextInput } from "../bn-input";
import { formatBn } from "../bn";
import { AccountHeadPicker, headDisplayName } from "../account-head-picker";
import { CategoryCard } from "./category-card";
import { RemoveButton } from "../remove-button";
import { isBlankCategory, plural } from "../describe-removal";
import { groupTotals } from "./calculations";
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
    <div className="overflow-hidden rounded-2xl border border-base bg-background">
      <div className="flex flex-wrap items-center gap-2 border-b border-base bg-section px-2 py-2 sm:flex-nowrap sm:px-3">
        <button
          type="button"
          aria-label={`${group.collapsed ? "Expand" : "Collapse"} group ${group.name}`}
          aria-expanded={!group.collapsed}
          onClick={() => onChange({ ...group, collapsed: !group.collapsed })}
          className="text-color-muted hover:text-color-base"
        >
          {group.collapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
        </button>
        <BnTextInput
          value={group.code}
          onChange={(code) => onChange({ ...group, code })}
          placeholder="Code"
          aria-label="Group code"
          maxLength={20}
          className="h-8 w-20 text-center text-sm"
        />
        <AccountHeadPicker
          type="expense"
          level="group"
          value={group.name}
          onChange={(name) => onChange({ ...group, name })}
          // Picking a group fills in its code range and name.
          onSelect={(head) => onChange({ ...group, code: head.code ?? "", name: headDisplayName(head) })}
          placeholder="Group name: type to search groups (e.g. Academic & Revenue Expenses)"
          className="order-last h-8 basis-full border-base bg-surface text-sm font-semibold shadow-none sm:order-none sm:min-w-0 sm:flex-1 sm:basis-0"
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

      <div className="flex flex-wrap gap-2 border-t border-base bg-section px-4 py-2">
        {PERIODS.map((p) => (
          <div key={p.key} className="min-w-[190px] flex-1 text-right text-sm">
            <span className="text-color-muted">গ্রুপের মোট </span>
            <span className="font-semibold text-color-base">{formatBn(totals[p.key])}</span>
          </div>
        ))}
      </div>
    </div>
  );
}