"use client";

import { Columns3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** One breakdown column whose heading a category can override on the printed budget. */
export interface HeadingField {
  key: string;
  label: string;
  /** The heading printed when this one is left empty. */
  defaultText: string;
}

/** Income detail columns (match the PDF's detailed income pages). */
export const INCOME_HEADING_FIELDS: HeadingField[] = [
  { key: "batchLabel", label: "Batch/course", defaultText: "ব্যাচ/কোর্স" },
  { key: "count", label: "Count", defaultText: "ছাত্র-ছাত্রী সংখ্যা" },
  { key: "rate", label: "Rate", defaultText: "ভর্তি ফি এর হার" },
  { key: "amount", label: "Amount", defaultText: "টাকার পরিমাণ" },
];

/** Expense detail columns (match the PDF's detailed expenditure pages). */
export const EXPENSE_HEADING_FIELDS: HeadingField[] = [
  { key: "quantity", label: "Quantity", defaultText: "সংখ্যা / পরিমাণ" },
  { key: "rate", label: "Rate", defaultText: "হার" },
];

type Labels = Record<string, string> | null | undefined;

const hasCustom = (labels: Labels) => !!labels && Object.values(labels).some((v) => v.trim());

/** Button for a category's header row; a dot marks a category with its own headings. */
export function ColumnHeadingsToggle({
  labels,
  open,
  onToggle,
}: {
  labels: Labels;
  open: boolean;
  onToggle: () => void;
}) {
  const custom = hasCustom(labels);
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={onToggle}
      aria-expanded={open}
      title="Column headings printed for this head in the detailed PDF pages"
      className={cn("h-8 shrink-0 gap-1 px-2 text-xs", custom ? "text-color-base" : "text-color-muted")}
    >
      <Columns3 size={14} />
      Column headings
      {custom && <span aria-label="custom headings set" className="size-1.5 rounded-full bg-primary" />}
    </Button>
  );
}

/**
 * Editor for a category's own column headings (its detail labels). Empty boxes
 * fall back to the default heading; when every box is empty the category has
 * no headings of its own. Keys this editor doesn't know about are kept.
 */
export function ColumnHeadingsPanel({
  fields,
  labels,
  onChange,
}: {
  fields: HeadingField[];
  labels: Labels;
  onChange: (labels: Record<string, string> | null) => void;
}) {
  const set = (key: string, text: string) => {
    const next: Record<string, string> = { ...(labels ?? {}) };
    if (text.trim()) next[key] = text;
    else delete next[key];
    onChange(hasCustom(next) ? next : null);
  };

  return (
    <div className="border-b border-base bg-section/60 px-3 py-2">
      <p className="mb-2 text-xs text-color-muted">
        Headings for this head&apos;s own row in the detailed PDF pages, e.g. মাস / মাসিক ভাড়ার পরিমাণ for rent.
        Leave all empty to use the standard headings.
      </p>
      <div className={cn("grid gap-2", fields.length > 2 ? "sm:grid-cols-4" : "sm:grid-cols-2")}>
        {fields.map((f) => (
          <label key={f.key} className="space-y-1">
            <span className="text-[11px] uppercase tracking-wide text-color-muted">{f.label}</span>
            <Input
              value={labels?.[f.key] ?? ""}
              onChange={(e) => set(f.key, e.target.value)}
              placeholder={f.defaultText}
              maxLength={120}
              aria-label={`${f.label} column heading`}
              className="h-8 text-sm"
            />
          </label>
        ))}
      </div>
    </div>
  );
}
