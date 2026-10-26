"use client";

import { ChevronDown, ChevronRight, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CategoryCard } from "./category-card";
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
      <div className="flex items-center gap-2 border-b-2 border-base bg-section px-4 py-3">
        <button
          type="button"
          onClick={() => onChange({ ...group, collapsed: !group.collapsed })}
          className="text-color-muted hover:text-color-base"
        >
          {group.collapsed ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
        </button>
        <Input
          value={group.code}
          onChange={(e) => onChange({ ...group, code: e.target.value })}
          placeholder="Group code"
          className="h-8 w-20 text-center text-sm font-semibold"
        />
        <Input
          value={group.name}
          onChange={(e) => onChange({ ...group, name: e.target.value })}
          placeholder="Group name (e.g. General Expenditure)"
          className="h-9 flex-1 border-none bg-transparent text-base font-bold shadow-none focus-visible:ring-0"
        />
        <Button type="button" variant="ghost" size="icon" onClick={onRemove} title="Remove group">
          <Trash2 size={16} className="text-destructive" />
        </Button>
      </div>

      {!group.collapsed && (
        <div className="space-y-3 p-4">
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