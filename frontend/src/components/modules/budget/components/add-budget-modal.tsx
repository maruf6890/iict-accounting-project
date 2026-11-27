"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Plus } from "lucide-react";
import { AppButton } from "@/components/base/AppButton";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { Combobox } from "@/components/base/combobox";

import type { BudgetModule } from "@/lib/types/budget";
import { getFinancialYearOptions, suggestBudgetTitles } from "@/lib/budget/financial-year";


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
  const yearOptions = getFinancialYearOptions();

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddBudgetFormValues>({
    defaultValues: { title: "", titleBn: "", financialYear: "" },
  });


  function handleYearChange(year: string, onChange: (value: string) => void) {
    onChange(year);
    const suggestion = suggestBudgetTitles(year);
    if (!getValues("title")) setValue("title", suggestion.en);
    if (!getValues("titleBn")) setValue("titleBn", suggestion.bn);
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
                  placeholder="Select financial year"
                />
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