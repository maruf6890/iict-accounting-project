"use client";
import * as React from "react";
import { useForm, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { SwitchField } from "@/components/base/switch-field";
import { SelectField } from "@/components/base/select-field";
import { Button } from "@/components/ui/button";
import { chartOfAccountSchema, type ChartOfAccountFormValues } from "@/lib/schemas";
import type { ChartOfAccount, FundControl } from "@/lib/types";

const DEFAULTS: ChartOfAccountFormValues = {
  fundControlId: 0,
  parentAccountId: null,
  accountLevel: 1,
  accountHead: "",
  accountHeadBangla: "",
  accountCode: "",
  ugcCode: "",
  accountGroup: undefined,
  coaMapping: "",
  isControlHead: false,
  openingBalance: 0,
  remarks: "",
};

export function ChartOfAccountsForm({
  open,
  onOpenChange,
  initial,
  fundControls,
  parentOptions,
  onSubmit,
  submitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: ChartOfAccount;
  fundControls: FundControl[];
  parentOptions: ChartOfAccount[];
  onSubmit: (values: ChartOfAccountFormValues) => void;
  submitting?: boolean;
}) {
  const { handleSubmit, control, reset, watch, formState: { errors } } = useForm<ChartOfAccountFormValues>({
    resolver: zodResolver(chartOfAccountSchema) as Resolver<ChartOfAccountFormValues>,
    defaultValues: initial ?? DEFAULTS,
  });

  React.useEffect(() => {
    if (open) reset(initial ?? DEFAULTS);
  }, [open, initial, reset]);

  const fundControlId = watch("fundControlId");

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={initial ? "Edit Account" : "Add Chart of Account Entry"}
      width="600px"
      footer={
        <>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="coa-form" disabled={submitting}>
            {initial ? "Save changes" : "Create account"}
          </Button>
        </>
      }
    >
      <form id="coa-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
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
          name="parentAccountId"
          control={control}
          render={({ field }) => (
            <SelectField
              title="Parent Account"
              subtitle="Leave empty for a root-level account head"
              searchable
              options={parentOptions
                .filter((p) => p.fundControlId === fundControlId)
                .map((p) => ({ label: `${p.accountCode} — ${p.accountHead}`, value: String(p.accountId) }))}
              value={field.value ? String(field.value) : undefined}
              onChange={(v) => field.onChange(v ? Number(v) : null)}
            />
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <Controller
            name="accountHead"
            control={control}
            render={({ field }) => (
              <TextInputField title="Account Head" required value={field.value} onChange={field.onChange} tip={errors.accountHead?.message} />
            )}
          />
          <Controller
            name="accountCode"
            control={control}
            render={({ field }) => (
              <TextInputField title="Account Code" required value={field.value} onChange={field.onChange} tip={errors.accountCode?.message} />
            )}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Controller
            name="accountHeadBangla"
            control={control}
            render={({ field }) => <TextInputField title="Account Head (Bangla)" value={field.value} onChange={field.onChange} />}
          />
          <Controller
            name="ugcCode"
            control={control}
            render={({ field }) => <TextInputField title="UGC Code" value={field.value} onChange={field.onChange} />}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Controller
            name="accountGroup"
            control={control}
            render={({ field }) => (
              <SelectField
                title="Account Group"
                options={["Assets", "Liabilities", "Income", "Expense"].map((g) => ({ label: g, value: g }))}
                value={field.value}
                onChange={(v) => field.onChange(v as string)}
              />
            )}
          />
          <Controller
            name="openingBalance"
            control={control}
            render={({ field }) => (
              <TextInputField title="Opening Balance" type="number" value={field.value} onChange={(v) => field.onChange(Number(v) || 0)} />
            )}
          />
        </div>
        <Controller
          name="coaMapping"
          control={control}
          render={({ field }) => <TextInputField title="COA Mapping" value={field.value} onChange={field.onChange} />}
        />
        <Controller
          name="remarks"
          control={control}
          render={({ field }) => <TextInputField title="Remarks" type="textarea" value={field.value} onChange={field.onChange} />}
        />
        <Controller
          name="isControlHead"
          control={control}
          render={({ field }) => (
            <SwitchField title="Is Control Head" subtitle="Control heads group children but aren't posted to directly" checked={field.value} onChange={field.onChange} />
          )}
        />
      </form>
    </Modal>
  );
}
