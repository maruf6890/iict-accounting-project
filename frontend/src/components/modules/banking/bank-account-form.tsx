"use client";
import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { SelectField } from "@/components/base/select-field";
import { Button } from "@/components/ui/button";
import { bankAccountSchema, type BankAccountFormValues } from "@/lib/schemas";
import type { BankAccount, BankBranch, ChartOfAccount, FundControl } from "@/lib/types";

const DEFAULTS: BankAccountFormValues = {
  branchId: 0,
  fundControlId: 0,
  chartOfAccountId: 0,
  accountName: "",
  accountNumber: "",
  accountDescription: "",
};

export function BankAccountForm({
  open,
  onOpenChange,
  initial,
  initialBranchId,
  branches,
  fundControls,
  chartOfAccounts,
  onSubmit,
  submitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: BankAccount;
  initialBranchId?: number;
  branches: BankBranch[];
  fundControls: FundControl[];
  chartOfAccounts: ChartOfAccount[];
  onSubmit: (values: BankAccountFormValues) => void;
  submitting?: boolean;
}) {
  const defaultValues = initial ?? { ...DEFAULTS, branchId: initialBranchId ?? 0 };
  const { handleSubmit, control, reset, watch, formState: { errors } } = useForm<BankAccountFormValues>({
    resolver: zodResolver(bankAccountSchema),
    defaultValues,
  });
  React.useEffect(() => {
    if (open) reset(initial ?? { ...DEFAULTS, branchId: initialBranchId ?? 0 });
  }, [open, initial, initialBranchId, reset]);

  const fundControlId = watch("fundControlId");

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={initial ? "Edit Bank Account" : "Add Bank Account"}
      width="520px"
      footer={
        <>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="bank-account-form" disabled={submitting}>
            {initial ? "Save changes" : "Create account"}
          </Button>
        </>
      }
    >
      <form id="bank-account-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Controller
          name="branchId"
          control={control}
          render={({ field }) => (
            <SelectField
              title="Branch"
              required
              options={branches.map((b) => ({ label: b.branchName, value: String(b.branchId) }))}
              value={field.value ? String(field.value) : undefined}
              onChange={(v) => field.onChange(Number(v))}
              tip={errors.branchId?.message}
            />
          )}
        />
        <Controller
          name="fundControlId"
          control={control}
          render={({ field }) => (
            <SelectField
              title="Fund Control"
              required
              searchable
              options={fundControls.map((f) => ({ label: f.fundControlName, value: String(f.fundControlId) }))}
              value={field.value ? String(field.value) : undefined}
              onChange={(v) => field.onChange(Number(v))}
              tip={errors.fundControlId?.message}
            />
          )}
        />
        <Controller
          name="chartOfAccountId"
          control={control}
          render={({ field }) => (
            <SelectField
              title="Chart Of Account"
              required
              searchable
              options={chartOfAccounts
                .filter((a) => a.fundControlId === fundControlId)
                .map((a) => ({ label: `${a.accountCode} — ${a.accountHead}`, value: String(a.accountId) }))}
              value={field.value ? String(field.value) : undefined}
              onChange={(v) => field.onChange(Number(v))}
              tip={errors.chartOfAccountId?.message}
            />
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <Controller
            name="accountName"
            control={control}
            render={({ field }) => <TextInputField title="Account Name" required value={field.value} onChange={field.onChange} tip={errors.accountName?.message} />}
          />
          <Controller
            name="accountNumber"
            control={control}
            render={({ field }) => <TextInputField title="Account Number" required value={field.value} onChange={field.onChange} tip={errors.accountNumber?.message} />}
          />
        </div>
        <Controller
          name="accountDescription"
          control={control}
          render={({ field }) => <TextInputField title="Account Description" type="textarea" value={field.value} onChange={field.onChange} />}
        />
      </form>
    </Modal>
  );
}
