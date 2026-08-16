"use client";
import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { SelectField } from "@/components/base/select-field";
import { SwitchField } from "@/components/base/switch-field";
import { Button } from "@/components/ui/button";
import { voucherConfigurationSchema, type VoucherConfigurationFormValues } from "@/lib/schemas";
import type { AccountingPeriod, FundControl, VoucherConfiguration } from "@/lib/types";

const DEFAULTS: VoucherConfigurationFormValues = {
  fundControlId: 0,
  periodId: 0,
  transactionType: "PAYMENT",
  voucherType: "Debit",
  startingNo: 1,
  numberLength: 5,
  prefix: "",
  suffix: "",
  separator: "#",
  autoNumbering: true,
  newNoEveryYear: true,
  commonDescription: true,
  eachAmountDescription: true,
  preparedByInfo: true,
  useFinancialYearSuffix: true,
};

export function VoucherConfigurationForm({
  open,
  onOpenChange,
  initial,
  fundControls,
  periods,
  onSubmit,
  submitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: VoucherConfiguration;
  fundControls: FundControl[];
  periods: AccountingPeriod[];
  onSubmit: (values: VoucherConfigurationFormValues) => void;
  submitting?: boolean;
}) {
  const { handleSubmit, control, reset, formState: { errors } } = useForm<VoucherConfigurationFormValues>({
    resolver: zodResolver(voucherConfigurationSchema),
    defaultValues: initial ?? DEFAULTS,
  });
  React.useEffect(() => {
    if (open) reset(initial ?? DEFAULTS);
  }, [open, initial, reset]);

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={initial ? "Edit Voucher Configuration" : "Add New Voucher Configuration"}
      width="600px"
      footer={
        <>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="voucher-config-form" disabled={submitting}>
            {initial ? "Save changes" : "Create configuration"}
          </Button>
        </>
      }
    >
      <form id="voucher-config-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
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
            name="periodId"
            control={control}
            render={({ field }) => (
              <SelectField
                title="Financial Year"
                required
                options={periods.map((p) => ({ label: p.yearName, value: String(p.periodId) }))}
                value={field.value ? String(field.value) : undefined}
                onChange={(v) => field.onChange(Number(v))}
                tip={errors.periodId?.message}
              />
            )}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Controller
            name="transactionType"
            control={control}
            render={({ field }) => (
              <SelectField
                title="Transaction Type"
                required
                options={["PAYMENT", "RECEIVE", "ADJUSTMENT", "TRANSFER"].map((t) => ({ label: t, value: t }))}
                value={field.value}
                onChange={(v) => field.onChange(v as string)}
              />
            )}
          />
          <Controller
            name="voucherType"
            control={control}
            render={({ field }) => (
              <SelectField
                title="Voucher Type"
                required
                options={["Debit", "Credit", "Journal", "Transfer"].map((t) => ({ label: t, value: t }))}
                value={field.value}
                onChange={(v) => field.onChange(v as string)}
              />
            )}
          />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Controller
            name="prefix"
            control={control}
            render={({ field }) => <TextInputField title="Prefix" placeholder="PV / RV / JV / TR" value={field.value} onChange={field.onChange} />}
          />
          <Controller
            name="suffix"
            control={control}
            render={({ field }) => <TextInputField title="Suffix" value={field.value} onChange={field.onChange} />}
          />
          <Controller
            name="separator"
            control={control}
            render={({ field }) => <TextInputField title="Separator" value={field.value} onChange={field.onChange} />}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Controller
            name="startingNo"
            control={control}
            render={({ field }) => (
              <TextInputField title="Starting No" type="number" value={field.value} onChange={(v) => field.onChange(Number(v) || 1)} />
            )}
          />
          <Controller
            name="numberLength"
            control={control}
            render={({ field }) => (
              <TextInputField title="Number Length" type="number" value={field.value} onChange={(v) => field.onChange(Number(v) || 5)} />
            )}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Controller name="autoNumbering" control={control} render={({ field }) => <SwitchField title="Auto Numbering" checked={field.value} onChange={field.onChange} />} />
          <Controller name="newNoEveryYear" control={control} render={({ field }) => <SwitchField title="New No Every Year" checked={field.value} onChange={field.onChange} />} />
          <Controller name="commonDescription" control={control} render={({ field }) => <SwitchField title="Common Description" checked={field.value} onChange={field.onChange} />} />
          <Controller name="eachAmountDescription" control={control} render={({ field }) => <SwitchField title="Each Amount Description" checked={field.value} onChange={field.onChange} />} />
          <Controller name="preparedByInfo" control={control} render={({ field }) => <SwitchField title="Prepared By Info" checked={field.value} onChange={field.onChange} />} />
          <Controller name="useFinancialYearSuffix" control={control} render={({ field }) => <SwitchField title="FY Suffix" checked={field.value} onChange={field.onChange} />} />
        </div>
      </form>
    </Modal>
  );
}
