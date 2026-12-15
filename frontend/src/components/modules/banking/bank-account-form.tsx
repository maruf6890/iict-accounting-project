"use client";
import { toBnDigits } from "@/lib/bn";
import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { SelectField } from "@/components/base/select-field";
import { Button } from "@/components/ui/button";
import { bankAccountSchema, type BankAccountFormValues } from "@/lib/schemas";
import { accountHeadApi, type AccountHead, type Fund } from "@/lib/api";
import type { BankAccount, BankBranch } from "@/lib/types";

const DEFAULTS: BankAccountFormValues = {
  branchId: 0,
  fundId: 0,
  accountHeadId: "",
  accountName: "",
  accountNumber: "",
  accountDescription: "",
};

const toValues = (initial?: BankAccount, initialBranchId?: number): BankAccountFormValues =>
  initial
    ? {
        branchId: initial.branchId,
        fundId: initial.fundId,
        accountHeadId: initial.accountHeadId,
        accountName: initial.accountName,
        accountNumber: initial.accountNumber,
        accountDescription: initial.accountDescription ?? "",
      }
    : { ...DEFAULTS, branchId: initialBranchId ?? 0 };

export function BankAccountForm({
  open,
  onOpenChange,
  initial,
  initialBranchId,
  branches,
  funds,
  onSubmit,
  submitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: BankAccount;
  initialBranchId?: number;
  branches: BankBranch[];
  funds: Fund[];
  onSubmit: (values: BankAccountFormValues) => void;
  submitting?: boolean;
}) {
  const { handleSubmit, control, reset, watch, setValue, formState: { errors } } = useForm<BankAccountFormValues>({
    resolver: zodResolver(bankAccountSchema),
    defaultValues: toValues(initial, initialBranchId),
  });
  React.useEffect(() => {
    if (open) reset(toValues(initial, initialBranchId));
  }, [open, initial, initialBranchId, reset]);

  // Account heads come from the selected fund; groups can't hold a bank account.
  const fundId = watch("fundId");
  const [heads, setHeads] = React.useState<AccountHead[]>([]);
  const [headsLoading, setHeadsLoading] = React.useState(false);
  React.useEffect(() => {
    if (!open || !fundId) {
      setHeads([]);
      return;
    }
    let cancelled = false;
    setHeadsLoading(true);
    accountHeadApi
      .listByFund(fundId)
      .then((rows) => !cancelled && setHeads(rows.filter((h) => !h.isGroup)))
      .catch(() => !cancelled && setHeads([]))
      .finally(() => !cancelled && setHeadsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [open, fundId]);

  const fundOptions = funds
    .filter((f) => f.isActive || f.id === initial?.fundId)
    .map((f) => ({ label: `${toBnDigits(f.code)} · ${f.nameEn}`, value: String(f.id) }));

  const headOptions = heads
    .filter((h) => h.isActive || h.id === initial?.accountHeadId)
    .map((h) => ({
      label: `${h.code ? `${toBnDigits(h.code)} · ` : ""}${h.nameEn}${h.group ? ` (${h.group.nameEn})` : ""}`,
      value: h.id,
    }));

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
      <form id="bank-account-form" noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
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
              error={errors.branchId?.message}
            />
          )}
        />
        <Controller
          name="fundId"
          control={control}
          render={({ field }) => (
            <SelectField
              title="Fund"
              required
              searchable
              options={fundOptions}
              value={field.value ? String(field.value) : undefined}
              onChange={(v) => {
                field.onChange(Number(v));
                // A head from the previous fund is no longer valid.
                setValue("accountHeadId", "");
              }}
              error={errors.fundId?.message}
            />
          )}
        />
        <Controller
          name="accountHeadId"
          control={control}
          render={({ field }) => (
            <SelectField
              title="Account head"
              subtitle={fundId ? "Heads in the selected fund" : "Pick a fund first"}
              required
              searchable
              disabled={!fundId || headsLoading}
              placeholder={headsLoading ? "Loading…" : undefined}
              options={headOptions}
              value={field.value || undefined}
              onChange={(v) => field.onChange(v as string)}
              error={errors.accountHeadId?.message}
            />
          )}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            name="accountName"
            control={control}
            render={({ field }) => <TextInputField title="Account Name" required value={field.value} onChange={field.onChange} error={errors.accountName?.message} />}
          />
          <Controller
            name="accountNumber"
            control={control}
            render={({ field }) => <TextInputField title="Account Number" required value={field.value} onChange={field.onChange} error={errors.accountNumber?.message} />}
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
