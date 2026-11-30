"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Plus } from "lucide-react";
import { AppButton } from "@/components/base/AppButton";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { Combobox } from "@/components/base/combobox";

import type { BudgetModule } from "@/lib/types/budget";
import { suggestBudgetTitles } from "@/lib/budget/financial-year";
import { accountingPeriodApi } from "@/lib/api";
import type { AccountingPeriod } from "@/lib/types";


export interface CreateBudgetInput {
  module: BudgetModule;
  title: string;
  titleBn: string;
  financialYear: string;
}

interface AddBudgetFormValues {
  title: string;
  titleBn: string;
  financialYear: string;
}

interface AddBudgetModalProps {
  module: BudgetModule;
  /** Resolve to false to keep the modal open (e.g. the save failed). */
  onCreate: (input: CreateBudgetInput) => void | boolean | Promise<void | boolean>;
}

export function AddBudgetModal({ module, onCreate }: AddBudgetModalProps) {
  const [open, setOpen] = useState(false);
  // Financial years come from the open accounting periods, newest first.
  const [periods, setPeriods] = useState<AccountingPeriod[] | null>(null);
  const [periodsError, setPeriodsError] = useState(false);

  useEffect(() => {
    if (!open || periods) return;
    let cancelled = false;
    setPeriodsError(false);
    accountingPeriodApi
      .list()
      .then((rows) => !cancelled && setPeriods(rows))
      .catch(() => !cancelled && setPeriodsError(true));
    return () => {
      cancelled = true;
    };
  }, [open, periods]);

  const yearOptions = useMemo(
    () =>
      (periods ?? [])
        .filter((p) => !p.isClosed)
        .sort((a, b) => b.periodStart.localeCompare(a.periodStart))
        .map((p) => ({ label: p.yearName, value: p.yearName })),
    [periods],
  );

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddBudgetFormValues>({
    defaultValues: { title: "", titleBn: "", financialYear: "" },
  });


  // The titles always follow the selected year; they can still be edited afterwards.
  function handleYearChange(year: string, onChange: (value: string) => void) {
    onChange(year);
    const suggestion = suggestBudgetTitles(year);
    setValue("title", suggestion.en, { shouldValidate: !!year });
    setValue("titleBn", suggestion.bn, { shouldValidate: !!year });
  }

  async function onSubmit(values: AddBudgetFormValues) {
    if ((await onCreate({ ...values, module })) === false) return;
    reset();
    setOpen(false);
  }

  return (
    <>
      <AppButton startIcon={<Plus className="size-4" />} onClick={() => setOpen(true)}>
        Add new budget
      </AppButton>

      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Add new budget"
        description="Pick a financial year and we'll suggest a title — or write your own."
        width="480px"
        footer={
          <AppButton type="submit" form="add-budget-form" disabled={isSubmitting}>
            Create budget
          </AppButton>
        }
      >
        <form id="add-budget-form" noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Controller
            name="financialYear"
            control={control}
            rules={{ required: "Financial year is required" }}
            render={({ field }) => (
              <div>
                <div className="mb-1 text-sm text-color-base">
                  Financial Year <span className="text-destructive">*</span>
                </div>
                <Combobox
                  options={yearOptions}
                  value={field.value}
                  onChange={(v) => handleYearChange(v ?? "", field.onChange)}
                  placeholder={periods || periodsError ? "Select financial year" : "Loading accounting periods…"}
                  disabled={!periods}
                  emptyText="No matching accounting period."
                />
                {periodsError && (
                  <p className="mt-1 text-xs text-destructive">
                    Couldn&apos;t load accounting periods.{" "}
                    <button type="button" className="underline" onClick={() => setPeriods(null)}>
                      Retry
                    </button>
                  </p>
                )}
                {periods && yearOptions.length === 0 && (
                  <p className="mt-1 text-xs text-color-muted">
                    No open accounting periods. Add one under Accounting Periods first.
                  </p>
                )}
                {errors.financialYear && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.financialYear.message}
                  </p>
                )}
              </div>
            )}
          />

          <Controller
            name="title"
            control={control}
            rules={{ required: "Title is required" }}
            render={({ field }) => (
              <div>
                <TextInputField
                  title="Title (English)"
                  required
                  placeholder="e.g. 2026-2027 Proposed Original Budget"
                  value={field.value}
                  onChange={(v) => field.onChange((v as string) ?? "")}
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-destructive">{errors.title.message}</p>
                )}
              </div>
            )}
          />

          <Controller
            name="titleBn"
            control={control}
            rules={{ required: "Bangla title is required" }}
            render={({ field }) => (
              <div>
                <TextInputField
                  title="Title (Bangla)"
                  required
                  placeholder="যেমন: ২০২৬-২০২৭ অর্থ বছরের প্রস্তাবিত মূল বাজেট"
                  value={field.value}
                  onChange={(v) => field.onChange((v as string) ?? "")}
                />
                {errors.titleBn && (
                  <p className="mt-1 text-xs text-destructive">{errors.titleBn.message}</p>
                )}
              </div>
            )}
          />
        </form>
      </Modal>
    </>
  );
}