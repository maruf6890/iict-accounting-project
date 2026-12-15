"use client";

import { Input } from "@/components/ui/input";
import { computeAmount, isComputed } from "./calculations";
import { Field } from "./field";
import { BnNumberInput } from "../bn-input";
import { formatBn as fmtBn } from "../bn";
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
      <Field label="ব্যাচ/টার্ম" className="mb-1.5">
        <Input
          value={value.batchLabel}
          onChange={(e) => update("batchLabel", e.target.value)}
            maxLength={200}
          placeholder="যেমন: ৫ জন কর্মচারী"
          className="h-7 text-sm"
        />
      </Field>

      <div className="grid grid-cols-3 gap-1.5">
        <Field label="সংখ্যা/পরিমাণ">
          <BnNumberInput
            value={value.quantity}
            onChange={(v) => update("quantity", v)}
            placeholder="—"
            className="h-7 text-sm"
          />
        </Field>
        <Field label="একক" className="col-span-2">
          <Input
            value={value.unitLabel}
            onChange={(e) => update("unitLabel", e.target.value)}
            maxLength={100}
            placeholder="যেমন: মাস, ক্লাস"
            className="h-7 text-sm"
          />
        </Field>
        <Field label="হার" className="col-span-3">
          <BnNumberInput
            value={value.rate}
            onChange={(v) => update("rate", v)}
            placeholder="—"
            className="h-7 text-sm"
          />
        </Field>
      </div>

      <div className="mt-1.5 border-t border-dashed border-base pt-1.5">
        <Field label={computed ? "টাকার পরিমাণ (স্বয়ংক্রিয়)" : "টাকার পরিমাণ"}>
          {computed ? (
            <div className="rounded bg-subsection px-1.5 py-1 text-sm font-medium text-color-base">
              {fmtBn(amount)}
            </div>
          ) : (
            <BnNumberInput
              value={value.amount}
              onChange={(v) => update("amount", v)}
              placeholder="০"
              className="h-7 text-sm"
            />
          )}
        </Field>
      </div>
    </div>
  );
}
