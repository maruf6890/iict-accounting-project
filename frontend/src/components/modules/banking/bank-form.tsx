"use client";
import { toBnDigits, toEnDigits } from "@/lib/bn";
import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/base/modal";
import { SelectField } from "@/components/base/select-field";
import { TextInputField } from "@/components/base/text-input-field";
import { Button } from "@/components/ui/button";
import { bankSchema, type BankFormValues } from "@/lib/schemas";
import type { Bank } from "@/lib/types";

const DEFAULTS: BankFormValues = { bankName: "", bankCode: "",  status: "ACTIVE" };

export function BankForm({
  open,
  onOpenChange,
  initial,
  onSubmit,
  submitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Bank;
  onSubmit: (values: BankFormValues) => void;
  submitting?: boolean;
}) {
  const { handleSubmit, control, reset, formState: { errors } } = useForm<BankFormValues>({
    resolver: zodResolver(bankSchema),
    defaultValues: initial ?? DEFAULTS,
  });
  React.useEffect(() => {
    if (open) reset(initial ?? DEFAULTS);
  }, [open, initial, reset]);

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={initial ? "Edit Bank" : "Add Bank"}
      width="420px"
      footer={
        <>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="bank-form" disabled={submitting}>
            {initial ? "Save changes" : "Create bank"}
          </Button>
        </>
      }
    >
      <form id="bank-form" noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Controller
          name="bankName"
          control={control}
          render={({ field }) => <TextInputField title="Bank Name" required value={field.value} onChange={field.onChange} error={errors.bankName?.message} />}
        />
        <Controller
          name="bankCode"
          control={control}
          render={({ field }) => <TextInputField title="Bank Code" required value={toBnDigits(field.value ?? "")} onChange={(v) => field.onChange(toEnDigits(String(v ?? "")))} error={errors.bankCode?.message} />}
        />
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <SelectField
              title="Status"
              required
              value={field.value}
              onChange={field.onChange}
              options={[
                { label: "Active", value: "ACTIVE" },
                { label: "Inactive", value: "INACTIVE" },
              ]}
            />
          )}
        />
      </form>
    </Modal>
  );
}
