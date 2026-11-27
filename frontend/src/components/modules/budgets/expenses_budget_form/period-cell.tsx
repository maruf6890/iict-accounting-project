"use client";

import { Input } from "@/components/ui/input";
import { computeAmount, fmt, isComputed } from "./calculations";
import { Field } from "./field";
import { ExpensePeriodValue } from "./types";

interface PeriodCellProps {
  value: ExpensePeriodValue;
  onChange: (value: ExpensePeriodValue) => void;
}

export function PeriodCell({ value, onChange }: PeriodCellProps) {
  const amount = computeAmount(value);
  const computed = isComputed(value);

  const update = (field: keyof ExpensePeriodValue, v: string) =>
    onChange({ ...value, [field]: v });

  return (
    <div className="min-w-[190px] flex-1 rounded-md border border-base bg-section p-2 [&_input:invalid]:border-destructive">
      <Field label="Batch/Term" className="mb-1.5">
        <Input
          value={value.batchLabel}
          onChange={(e) => update("batchLabel", e.target.value)}
            maxLength={200}
          placeholder="e.g. 5 staff"
          className="h-7 text-sm"
        />
      </Field>

      <div className="grid grid-cols-3 gap-1.5">
        <Field label="Qty">
          <Input
            type="number"
            min={0}
            value={value.quantity}
            onChange={(e) => update("quantity", e.target.value)}
            placeholder="—"
            className="h-7 text-sm"
          />
        </Field>
        <Field label="Unit" className="col-span-2">
          <Input
            value={value.unitLabel}
            onChange={(e) => update("unitLabel", e.target.value)}
            maxLength={100}
            placeholder="e.g. months, classes"
            className="h-7 text-sm"
          />
        </Field>
        <Field label="Rate" className="col-span-3">
          <Input
            type="number"
            min={0}
            value={value.rate}
            onChange={(e) => update("rate", e.target.value)}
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
    </div>
  );
}
