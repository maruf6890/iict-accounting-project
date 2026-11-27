"use client";
import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { SelectField } from "@/components/base/select-field";
import { Button } from "@/components/ui/button";
import { bankBranchSchema, type BankBranchFormValues } from "@/lib/schemas";
import type { Bank, BankBranch } from "@/lib/types";

const DEFAULTS: BankBranchFormValues = { bankId: 0, branchName: "", address: "", contact: "", email: "" };

export function BankBranchForm({
  open,
  onOpenChange,
  initial,
  banks,
  initialBankId,
  onSubmit,
  submitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: BankBranch;
  banks: Bank[];
  initialBankId?: number;
  onSubmit: (values: BankBranchFormValues) => void;
  submitting?: boolean;
}) {
  const defaultValues = initial ?? { ...DEFAULTS, bankId: initialBankId ?? 0 };
  const { handleSubmit, control, reset, formState: { errors } } = useForm<BankBranchFormValues>({
    resolver: zodResolver(bankBranchSchema),
    defaultValues,
  });
  React.useEffect(() => {
    if (open) reset(initial ?? { ...DEFAULTS, bankId: initialBankId ?? 0 });
  }, [open, initial, initialBankId, reset]);

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={initial ? "Edit Branch" : "Add Branch"}
      width="480px"
      footer={
        <>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="branch-form" disabled={submitting}>
            {initial ? "Save changes" : "Create branch"}
          </Button>
        </>
      }
    >
      <form id="branch-form" noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Controller
          name="bankId"
          control={control}
          render={({ field }) => (
            <SelectField
              title="Bank"
              required
              options={banks.map((b) => ({ label: b.bankName, value: String(b.bankId) }))}
              value={field.value ? String(field.value) : undefined}
              onChange={(v) => field.onChange(Number(v))}
              error={errors.bankId?.message}
            />
          )}
        />
        <Controller
          name="branchName"
          control={control}
          render={({ field }) => <TextInputField title="Branch Name" required value={field.value} onChange={field.onChange} error={errors.branchName?.message} />}
        />
        <Controller
          name="address"
          control={control}
          render={({ field }) => <TextInputField title="Address" type="textarea" value={field.value} onChange={field.onChange} />}
        />
        <div className="grid grid-cols-2 gap-4">
          <Controller
            name="contact"
            control={control}
            render={({ field }) => <TextInputField title="Contact" value={field.value} onChange={field.onChange} />}
          />
          <Controller
            name="email"
            control={control}
            render={({ field }) => <TextInputField title="Email" type="email" value={field.value} onChange={field.onChange} error={errors.email?.message} />}
          />
        </div>
      </form>
    </Modal>
  );
}
