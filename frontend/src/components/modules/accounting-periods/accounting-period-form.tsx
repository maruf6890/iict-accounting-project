"use client";
import * as React from "react";
import { Modal } from "@/components/base/modal";
import { SwitchField } from "@/components/base/switch-field";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/base/DatePicker";
import type { AccountingPeriod } from "@/lib/types";

export interface AccountingPeriodFormValues {
  yearName: string;
  periodStart: string;
  periodEnd: string;
  isClosed: boolean;
}

const DEFAULTS = { periodStart: "", periodEnd: "", isClosed: false };

/**
 * Serializes a Date to a "YYYY-MM-DD" string using LOCAL date parts.
 * `date.toISOString().slice(0, 10)` converts to UTC first, which can shift
 * the date by a day in timezones behind or ahead of UTC (e.g. picking the
 * 5th can silently save as the 4th). This stays in local time throughout.
 */
function toDateOnlyString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** "2026" if start and end fall in the same year, otherwise "2026-2027". */
function deriveYearName(periodStart: string, periodEnd: string): string {
  const startYear = periodStart.slice(0, 4);
  const endYear = periodEnd.slice(0, 4);
  if (!startYear) return "";
  if (!endYear || endYear === startYear) return startYear;
  return `${startYear}-${endYear}`;
}

type FormErrors = { periodStart?: string; periodEnd?: string };

function validate(periodStart: string, periodEnd: string): FormErrors {
  const errors: FormErrors = {};
  if (!periodStart) errors.periodStart = "Start date is required";
  if (!periodEnd) errors.periodEnd = "End date is required";
  if (periodStart && periodEnd && periodEnd < periodStart) {
    errors.periodEnd = "End date must be on or after the start date";
  }
  return errors;
}

export function AccountingPeriodForm({
  open,
  onOpenChange,
  initial,
  onSubmit,
  submitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: AccountingPeriod;
  onSubmit: (values: AccountingPeriodFormValues) => void;
  submitting?: boolean;
}) {
  const [periodStart, setPeriodStart] = React.useState(initial?.periodStart ?? DEFAULTS.periodStart);
  const [periodEnd, setPeriodEnd] = React.useState(initial?.periodEnd ?? DEFAULTS.periodEnd);
  const [isClosed, setIsClosed] = React.useState(initial?.isClosed ?? DEFAULTS.isClosed);
  const [errors, setErrors] = React.useState<FormErrors>({});

  React.useEffect(() => {
    if (open) {
      setPeriodStart(initial?.periodStart ?? DEFAULTS.periodStart);
      setPeriodEnd(initial?.periodEnd ?? DEFAULTS.periodEnd);
      setIsClosed(initial?.isClosed ?? DEFAULTS.isClosed);
      setErrors({});
    }
  }, [open, initial]);

  const yearName = deriveYearName(periodStart, periodEnd);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validate(periodStart, periodEnd);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      onSubmit({ yearName, periodStart, periodEnd, isClosed });
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={initial ? "Edit Accounting Period" : "Add Accounting Period"}
      width="480px"
      footer={
        <>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="period-form" disabled={submitting}>
            {initial ? "Save changes" : "Create period"}
          </Button>
        </>
      }
    >
      <form id="period-form" noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
        {yearName && <p className="text-sm text-muted-foreground">Year: {yearName}</p>}
        <div className="grid grid-cols-2 gap-2">
          <DatePicker
            label="Period Start Date"
            required
            date={periodStart ? new Date(periodStart) : undefined}
            setDate={(v) => {
              setPeriodStart(v ? toDateOnlyString(v) : "");
              setErrors((prev) => ({ ...prev, periodStart: undefined }));
            }}
          />
          <DatePicker
            label="Period End Date"
            required
            date={periodEnd ? new Date(periodEnd) : undefined}
            setDate={(v) => {
              setPeriodEnd(v ? toDateOnlyString(v) : "");
              setErrors((prev) => ({ ...prev, periodEnd: undefined }));
            }}
          />
        </div>
        {errors.periodStart && <p className="text-sm text-destructive">{errors.periodStart}</p>}
        {errors.periodEnd && <p className="text-sm text-destructive">{errors.periodEnd}</p>}
        <SwitchField
          title="Is Closed"
          subtitle="Closed periods reject new vouchers"
          checked={isClosed}
          onChange={setIsClosed}
        />
      </form>
    </Modal>
  );
}