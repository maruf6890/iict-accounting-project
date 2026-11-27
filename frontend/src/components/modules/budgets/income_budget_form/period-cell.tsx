"use client";

import { Input } from "@/components/ui/input";
import { computeAmount, computeUniversityPayable, fmt, isComputed } from "./calculations";
import { Field } from "./field";
import { IncomePeriodValue } from "./types";

interface PeriodCellProps {
  value: IncomePeriodValue;
  onChange: (value: IncomePeriodValue) => void;
  showUniversityPayable: boolean;
}

export function PeriodCell({ value, onChange, showUniversityPayable }: PeriodCellProps) {
  const amount = computeAmount(value);
  const payable = computeUniversityPayable(value, amount);
  const computed = isComputed(value);

  const update = (field: keyof IncomePeriodValue, v: string) =>
    onChange({ ...value, [field]: v });

  return (
    <div className="min-w-[190px] flex-1 rounded-md border border-base bg-section p-2 [&_input:invalid]:border-destructive">
      <div className="grid grid-cols-2 gap-1.5">
        <Field label="Batch/Term" className="col-span-2">
          <Input
            value={value.batchLabel}
            onChange={(e) => update("batchLabel", e.target.value)}
            maxLength={200}
            placeholder="e.g. 8th batch"
            className="h-7 text-sm"
          />
        </Field>
        <Field label="Count">
          <Input
            type="number"
            min={0}
            value={value.studentCount}
            onChange={(e) => update("studentCount", e.target.value)}
            placeholder="—"
            className="h-7 text-sm"
          />
        </Field>
        <Field label="Rate/head">
          <Input
            type="number"
            min={0}
            value={value.ratePerHead}
            onChange={(e) => update("ratePerHead", e.target.value)}
            placeholder="—"
            className="h-7 text-sm"
          />
        </Field>
      </div>

      <div className="mt-1.5 border-t border-dashed border-base pt-1.5">
        <Field label={computed ? "Amount (auto)" : "Amount"}>
          {computed ? (
            <div className="rounded bg-subsection px-1.5 py-1 text-sm font-medium text-color-base">
              {fmt(amount)}
            </div>
          ) : (
            <Input
              type="number"
              min={0}
              value={value.amount}
              onChange={(e) => update("amount", e.target.value)}
              placeholder="0"
              className="h-7 text-sm"
            />
          )}
        </Field>
      </div>

      {showUniversityPayable && (
        <div className="mt-1.5 flex items-end gap-1.5">
          <Field label="Univ. %" className="w-16">
            <Input
              type="number"
              min={0}
              value={value.universityPayablePercent}
              onChange={(e) => update("universityPayablePercent", e.target.value)}
              max={100}
              className="h-7 text-sm"
            />
          </Field>
          <Field label="Payable to univ." className="flex-1">
            <div className="rounded bg-subsection px-1.5 py-1 text-sm text-color-muted">
              {fmt(payable)}
            </div>
          </Field>
        </div>
      )}
    </div>
  );
}
