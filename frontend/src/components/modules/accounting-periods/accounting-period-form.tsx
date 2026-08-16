"use client";
import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { SwitchField } from "@/components/base/switch-field";
import { DateTimeField } from "@/components/base/date-time-field";
import { Button } from "@/components/ui/button";
import { accountingPeriodSchema, type AccountingPeriodFormValues } from "@/lib/schemas";
import type { AccountingPeriod } from "@/lib/types";

const DEFAULTS: AccountingPeriodFormValues = { yearName: "", periodStart: "", periodEnd: "", isClosed: false };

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
  const { handleSubmit, control, reset, formState: { errors } } = useForm<AccountingPeriodFormValues>({
    resolver: zodResolver(accountingPeriodSchema),
    defaultValues: initial ?? DEFAULTS,
  });

  React.useEffect(() => {
    if (open) reset(initial ?? DEFAULTS);
  }, [open, initial, reset]);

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
      <form id="period-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Controller
          name="yearName"
          control={control}
          render={({ field }) => (
            <TextInputField title="Year Name" required placeholder="2024-2025" value={field.value} onChange={field.onChange} tip={errors.yearName?.message} />
          )}
        />
        <Controller
          name="periodStart"
          control={control}
          render={({ field }) => (
            <DateTimeField
              title="Period Start Date"
              required
              mode="date"
              value={field.value ? new Date(field.value) : undefined}
              onChange={(v) => field.onChange(v instanceof Date ? v.toISOString().slice(0, 10) : "")}
            />
          )}
        />
        <Controller
          name="periodEnd"
          control={control}
          render={({ field }) => (
            <DateTimeField
              title="Period End Date"
              required
              mode="date"
              value={field.value ? new Date(field.value) : undefined}
              onChange={(v) => field.onChange(v instanceof Date ? v.toISOString().slice(0, 10) : "")}
              tip={errors.periodEnd?.message}
            />
          )}
        />
        <Controller
          name="isClosed"
          control={control}
          render={({ field }) => <SwitchField title="Is Closed" subtitle="Closed periods reject new vouchers" checked={field.value} onChange={field.onChange} />}
        />
      </form>
    </Modal>
  );
}
