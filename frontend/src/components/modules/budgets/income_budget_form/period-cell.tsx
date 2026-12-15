"use client";

import { Input } from "@/components/ui/input";
import { computeAmount, computeUniversityPayable, isComputed } from "./calculations";
import { Field } from "./field";
import { BnNumberInput } from "../bn-input";
import { formatBn as fmtBn } from "../bn";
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
        <Field label="ব্যাচ/টার্ম" className="col-span-2">
          <Input
            value={value.batchLabel}
            onChange={(e) => update("batchLabel", e.target.value)}
            maxLength={200}
            placeholder="যেমন: ৮ম ব্যাচ"
            className="h-7 text-sm"
          />
        </Field>
        <Field label="সংখ্যা">
          <BnNumberInput
            value={value.studentCount}
            onChange={(v) => update("studentCount", v)}
            placeholder="—"
            className="h-7 text-sm"
          />
        </Field>
        <Field label="জনপ্রতি হার">
          <BnNumberInput
            value={value.ratePerHead}
            onChange={(v) => update("ratePerHead", v)}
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

      {showUniversityPayable && (
        <div className="mt-1.5 flex items-end gap-1.5">
          <Field label="বিশ্ববিদ্যালয় %" className="w-24">
            <BnNumberInput
              value={value.universityPayablePercent}
              onChange={(v) => update("universityPayablePercent", v)}
              max={100}
              className="h-7 text-sm"
            />
          </Field>
          <Field label="বিশ্ববিদ্যালয়ের প্রাপ্য" className="flex-1">
            <div className="rounded bg-subsection px-1.5 py-1 text-sm text-color-muted">
              {fmtBn(payable)}
            </div>
          </Field>
        </div>
      )}
    </div>
  );
}
