"use client";
import * as React from "react";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { TextInputField } from "@/components/base/text-input-field";
import { SelectField } from "@/components/base/select-field";
import { SwitchField } from "@/components/base/switch-field";
import { DateTimeField } from "@/components/base/date-time-field";
import { Button } from "@/components/ui/button";
import { voucherSchema, type VoucherFormValues } from "@/lib/schemas";
import type {
  AccountingPeriod,
  BankAccount,
  ChartOfAccount,
  CostCentre,
  FundControl,
  Voucher,
  VoucherConfiguration,
} from "@/lib/types";

function defaults(): VoucherFormValues {
  return {
    fundControlId: 0,
    periodId: 0,
    voucherConfigId: 0,
    costCentreId: null,
    transactionType: "PAYMENT",
    voucherNo: "",
    voucherDate: new Date().toISOString().slice(0, 10),
    postingDate: new Date().toISOString().slice(0, 10),
    fileNo: "",
    pageNo: "",
    description: "",
    payTo: "",
    transactionMode: "Bank",
    bankAccountId: null,
    chequeNo: "",
    isInstitute: false,
    totalAmount: 0,
    amountInWords: "",
    isPosted: false,
    preparedByUserId: null,
    details: [
      { lineNo: 1, accountId: 0, debitAmount: 0, creditAmount: 0, description: "" },
      { lineNo: 2, accountId: 0, debitAmount: 0, creditAmount: 0, description: "" },
    ],
  };
}

export function VoucherForm({
  initial,
  fundControls,
  periods,
  voucherConfigs,
  costCentres,
  chartOfAccounts,
  bankAccounts,
  onSubmit,
  submitting,
}: {
  initial?: Voucher;
  fundControls: FundControl[];
  periods: AccountingPeriod[];
  voucherConfigs: VoucherConfiguration[];
  costCentres: CostCentre[];
  chartOfAccounts: ChartOfAccount[];
  bankAccounts: BankAccount[];
  onSubmit: (values: VoucherFormValues) => void;
  submitting?: boolean;
}) {
  const {
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<VoucherFormValues>({
    resolver: zodResolver(voucherSchema),
    defaultValues: initial ?? defaults(),
  });

  const { fields, append, remove } = useFieldArray({ control, name: "details" });
  const fundControlId = watch("fundControlId");
  const details = watch("details");
  const totalDebit = details.reduce((s, d) => s + (Number(d.debitAmount) || 0), 0);
  const totalCredit = details.reduce((s, d) => s + (Number(d.creditAmount) || 0), 0);
  const balanced = Math.abs(totalDebit - totalCredit) < 0.01;

  const accountOptions = chartOfAccounts
    .filter((a) => a.fundControlId === fundControlId && !a.isControlHead)
    .map((a) => ({ label: `${a.accountCode} — ${a.accountHead}`, value: String(a.accountId) }));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <div className="rounded-lg border border-base bg-surface p-5">
        <h2 className="text-sm font-semibold text-ink mb-4">Voucher Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            name="voucherConfigId"
            control={control}
            render={({ field }) => (
              <SelectField
                title="Voucher Configuration"
                required
                options={voucherConfigs
                  .filter((c) => c.fundControlId === fundControlId)
                  .map((c) => ({ label: `${c.prefix} — ${c.transactionType}`, value: String(c.voucherConfigId) }))}
                value={field.value ? String(field.value) : undefined}
                onChange={(v) => field.onChange(Number(v))}
                tip={errors.voucherConfigId?.message}
              />
            )}
          />
          <Controller
            name="voucherNo"
            control={control}
            render={({ field }) => <TextInputField title="Voucher No" required value={field.value} onChange={field.onChange} tip={errors.voucherNo?.message} />}
          />
          <Controller
            name="costCentreId"
            control={control}
            render={({ field }) => (
              <SelectField
                title="Cost Center / Institute"
                options={costCentres.map((c) => ({ label: c.name, value: String(c.costCentreId) }))}
                value={field.value ? String(field.value) : undefined}
                onChange={(v) => field.onChange(v ? Number(v) : null)}
              />
            )}
          />
          <Controller
            name="voucherDate"
            control={control}
            render={({ field }) => (
              <DateTimeField
                title="Voucher Date"
                required
                mode="date"
                value={field.value ? new Date(field.value) : undefined}
                onChange={(v) => field.onChange(v instanceof Date ? v.toISOString().slice(0, 10) : "")}
                tip={errors.voucherDate?.message}
              />
            )}
          />
          <Controller
            name="postingDate"
            control={control}
            render={({ field }) => (
              <DateTimeField
                title="Posting Date"
                required
                mode="date"
                value={field.value ? new Date(field.value) : undefined}
                onChange={(v) => field.onChange(v instanceof Date ? v.toISOString().slice(0, 10) : "")}
                tip={errors.postingDate?.message}
              />
            )}
          />
          <Controller
            name="payTo"
            control={control}
            render={({ field }) => <TextInputField title="Pay To" value={field.value} onChange={field.onChange} />}
          />
          <Controller
            name="fileNo"
            control={control}
            render={({ field }) => <TextInputField title="File No" value={field.value} onChange={field.onChange} />}
          />
          <Controller
            name="pageNo"
            control={control}
            render={({ field }) => <TextInputField title="Page No" value={field.value} onChange={field.onChange} />}
          />
          <Controller
            name="transactionMode"
            control={control}
            render={({ field }) => (
              <SelectField
                title="Transaction Mode"
                options={[
                  { label: "Bank", value: "Bank" },
                  { label: "Cash", value: "Cash" },
                ]}
                value={field.value}
                onChange={(v) => field.onChange(v as string)}
              />
            )}
          />
          {watch("transactionMode") === "Bank" && (
            <>
              <Controller
                name="bankAccountId"
                control={control}
                render={({ field }) => (
                  <SelectField
                    title="Bank Account"
                    options={bankAccounts
                      .filter((a) => a.fundControlId === fundControlId)
                      .map((a) => ({ label: `${a.accountName} (${a.accountNumber})`, value: String(a.bankAccountId) }))}
                    value={field.value ? String(field.value) : undefined}
                    onChange={(v) => field.onChange(v ? Number(v) : null)}
                  />
                )}
              />
              <Controller
                name="chequeNo"
                control={control}
                render={({ field }) => <TextInputField title="Cheque No" value={field.value} onChange={field.onChange} />}
              />
            </>
          )}
          <Controller
            name="totalAmount"
            control={control}
            render={({ field }) => (
              <TextInputField title="Payment / Receive Amount" required type="number" value={field.value} onChange={(v) => field.onChange(Number(v) || 0)} />
            )}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Controller
            name="description"
            control={control}
            render={({ field }) => <TextInputField title="Description" type="textarea" value={field.value} onChange={field.onChange} />}
          />
          <Controller
            name="amountInWords"
            control={control}
            render={({ field }) => <TextInputField title="Amount In Words" type="textarea" value={field.value} onChange={field.onChange} />}
          />
        </div>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <Controller
            name="isInstitute"
            control={control}
            render={({ field }) => <SwitchField title="Is Institute" checked={field.value} onChange={field.onChange} />}
          />
          <Controller
            name="isPosted"
            control={control}
            render={({ field }) => <SwitchField title="Is Posted" checked={field.value} onChange={field.onChange} />}
          />
        </div>
      </div>

      <div className="rounded-lg border border-base bg-surface p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-ink">Account Information</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ lineNo: fields.length + 1, accountId: 0, debitAmount: 0, creditAmount: 0, description: "" })}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Line
          </Button>
        </div>

        <div className="flex flex-col gap-3">
          {fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_2fr_auto] gap-3 items-start rounded-md border border-base p-3">
              <Controller
                name={`details.${index}.accountId`}
                control={control}
                render={({ field: f }) => (
                  <SelectField
                    title="Account Head"
                    searchable
                    options={accountOptions}
                    value={f.value ? String(f.value) : undefined}
                    onChange={(v) => f.onChange(Number(v))}
                  />
                )}
              />
              <Controller
                name={`details.${index}.debitAmount`}
                control={control}
                render={({ field: f }) => (
                  <TextInputField title="Debit" type="number" value={f.value} onChange={(v) => f.onChange(Number(v) || 0)} />
                )}
              />
              <Controller
                name={`details.${index}.creditAmount`}
                control={control}
                render={({ field: f }) => (
                  <TextInputField title="Credit" type="number" value={f.value} onChange={(v) => f.onChange(Number(v) || 0)} />
                )}
              />
              <Controller
                name={`details.${index}.description`}
                control={control}
                render={({ field: f }) => <TextInputField title="Description" value={f.value} onChange={f.onChange} />}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="mt-6"
                disabled={fields.length <= 2}
                onClick={() => remove(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end gap-6 mt-4 pt-4 border-t border-base text-sm">
          <span className="text-muted">
            Total Debit: <span className="text-ink font-medium">{totalDebit.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </span>
          <span className="text-muted">
            Total Credit: <span className="text-ink font-medium">{totalCredit.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </span>
          <span className={balanced ? "text-green-600 font-medium" : "text-destructive font-medium"}>
            {balanced ? "Balanced" : "Not balanced"}
          </span>
        </div>
        {errors.details && typeof errors.details.message === "string" && (
          <p className="text-xs text-destructive mt-2">{errors.details.message}</p>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={submitting}>
          {initial ? "Save changes" : "Create voucher"}
        </Button>
      </div>
    </form>
  );
}
