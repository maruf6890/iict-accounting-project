"use client";

import { SelectField } from "@/components/base/select-field";
import { TextInputField } from "@/components/base/text-input-field";
import { Input } from "@/components/ui/input";

/** The budget's own fields, as the form edits them. */
export interface BudgetDetailsValue {
  title: string;
  titleBn: string;
  financialYear: string;
  /** YYYY-MM-DD the actual column is up to; empty when not set. */
  actualAsOf: string;
}

export type BudgetDetailsErrors = Partial<Record<keyof BudgetDetailsValue, string>>;

const YEAR_RULE = /^(\d{4})-(\d{4})$/;

export function validateBudgetDetails(value: BudgetDetailsValue): BudgetDetailsErrors {
  const errors: BudgetDetailsErrors = {};
  if (!value.title.trim()) errors.title = "Title is required";
  else if (value.title.trim().length > 300) errors.title = "Use 300 characters or fewer";
  if (value.titleBn.trim().length > 300) errors.titleBn = "Use 300 characters or fewer";
  const year = value.financialYear.match(YEAR_RULE);
  if (!year || Number(year[2]) !== Number(year[1]) + 1) errors.financialYear = "Select a financial year such as 2026-2027";
  return errors;
}

interface BudgetDetailsFormProps {
  value: BudgetDetailsValue;
  onChange: (value: BudgetDetailsValue) => void;
  errors?: BudgetDetailsErrors;
  /** Financial years to pick from (open accounting periods). */
  yearOptions: string[];
}

export function BudgetDetailsForm({ value, onChange, errors = {}, yearOptions }: BudgetDetailsFormProps) {
  const set = <K extends keyof BudgetDetailsValue>(key: K, next: BudgetDetailsValue[K]) => onChange({ ...value, [key]: next });
  // The current year stays selectable even if its accounting period is closed or missing.
  const years = Array.from(new Set([value.financialYear, ...yearOptions].filter(Boolean)));

  return (
    <div className="w-full space-y-4 rounded-xl border border-base bg-surface p-4 sm:p-6">
      <div>
        <h2 className="text-lg font-bold text-color-base">Budget details</h2>
        <p className="text-sm text-color-muted">
          The title and financial year are printed on the budget. The financial year sets the years shown above the
          four columns.
        </p>
      </div>

      <TextInputField
        title="Title"
        required
        value={value.title}
        error={errors.title}
        onChange={(v) => set("title", String(v ?? ""))}
      />
      <TextInputField
        title="Title in Bengali"
        subtitle="Printed at the top of every page of the PDF"
        value={value.titleBn}
        error={errors.titleBn}
        onChange={(v) => set("titleBn", String(v ?? ""))}
      />
      <SelectField
        className="[&_button]:w-full"
        title="Financial year"
        required
        searchable
        options={years.map((y) => ({ label: y, value: y }))}
        value={value.financialYear || undefined}
        error={errors.financialYear}
        onChange={(v) => set("financialYear", v as string)}
      />
      <label className="block space-y-1">
        <span className="text-sm font-medium text-ink">Actual column is up to</span>
        <span className="block text-xs text-ink">
          Printed after the heading of the actual column, e.g. (২৯.০৬.২০২৬ পর্যন্ত). Leave empty to print only the year.
        </span>
        <Input
          type="date"
          value={value.actualAsOf}
          onChange={(e) => set("actualAsOf", e.target.value)}
          className="h-9 max-w-xs"
          aria-label="Actual column is up to"
        />
      </label>
    </div>
  );
}
