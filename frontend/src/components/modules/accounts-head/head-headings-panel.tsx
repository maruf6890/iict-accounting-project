"use client";

import { useState } from "react";
import { AppButton } from "@/components/base/AppButton";
import { Input } from "@/components/ui/input";
import {
  EXPENSE_HEADING_FIELDS,
  INCOME_HEADING_FIELDS,
} from "@/components/modules/budgets/column-headings";
import type { AccountHead } from "./types";

export type Labels = Record<string, string>;

export const hasHeadings = (labels: Labels | null | undefined) =>
  !!labels && Object.values(labels).some((v) => v.trim());

interface HeadHeadingsPanelProps {
  head: AccountHead;
  onSave: (labels: Labels | null) => Promise<void>;
  onCancel: () => void;
}

/**
 * Opens under a head's row: its standard column headings for the detailed
 * budget pages. Budgets copy them onto the category when the head is picked.
 */
export function HeadHeadingsPanel({ head, onSave, onCancel }: HeadHeadingsPanelProps) {
  const fields = head.accountType === "income" ? INCOME_HEADING_FIELDS : EXPENSE_HEADING_FIELDS;
  const [labels, setLabels] = useState<Labels>(head.detailLabels ?? {});
  const [saving, setSaving] = useState(false);

  const kept = Object.fromEntries(Object.entries(labels).filter(([, v]) => v.trim()));
  const next = Object.keys(kept).length > 0 ? kept : null;
  const changed = JSON.stringify(next) !== JSON.stringify(hasHeadings(head.detailLabels) ? head.detailLabels : null);

  const save = async () => {
    setSaving(true);
    try {
      await onSave(next);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="border-t border-base bg-section/60 px-4 py-3" style={{ paddingLeft: 56 }}>
      <p className="mb-2 text-xs text-color-muted">
        Standard column headings for this head in the detailed budget pages, e.g. মাস / মাসিক ভাড়ার পরিমাণ for rent.
        They are filled in when the head is picked in a budget. Leave a box empty to use the default.
      </p>
      <div className={`grid gap-2 ${fields.length > 2 ? "sm:grid-cols-4" : "sm:grid-cols-2"}`}>
        {fields.map((f) => (
          <label key={f.key} className="space-y-1">
            <span className="text-[11px] uppercase tracking-wide text-color-muted">{f.label}</span>
            <Input
              value={labels[f.key] ?? ""}
              onChange={(e) => setLabels((prev) => ({ ...prev, [f.key]: e.target.value }))}
              placeholder={f.defaultText}
              maxLength={120}
              aria-label={`${head.nameEn} ${f.label} heading`}
              className="h-8 bg-surface text-sm"
            />
          </label>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <AppButton type="button" onClick={save} loading={saving} disabled={saving || !changed}>
          Save headings
        </AppButton>
        <AppButton type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </AppButton>
      </div>
    </div>
  );
}
