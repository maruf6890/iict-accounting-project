"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Plus } from "lucide-react";
import { AppButton } from "@/components/base/AppButton";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { Combobox } from "@/components/base/combobox";

import type { BudgetModule } from "@/lib/types/budget";
import { toast } from "sonner";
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
  const [showAddYear, setShowAddYear] = useState(false);
  const [newYear, setNewYear] = useState("");
  const [newYearError, setNewYearError] = useState("");
  const [addingYear, setAddingYear] = useState(false);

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
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddBudgetFormValues>({
    defaultValues: { title: "", titleBn: "", financialYear: "" },
  });


  // Creates a July–June accounting period for the typed year (e.g. "2027-2028") and selects it.
  async function addYear(onChange: (value: string) => void) {
    const name = newYear.trim();
    const match = name.match(/^(\d{4})-(\d{4})$/);
    if (!match || Number(match[2]) !== Number(match[1]) + 1) {
      setNewYearError("Use the format 2027-2028.");
      return;
    }
    if (periods?.some((p) => p.yearName === name)) {
      setNewYearError("This financial year already exists.");
      return;
    }
    setAddingYear(true);
    try {
      const created = await accountingPeriodApi.create({
        yearName: name,
        periodStart: `${match[1]}-07-01`,
        periodEnd: `${match[2]}-06-30`,
        isClosed: false,
      });
      setPeriods((prev) => [...(prev ?? []), created]);
      onChange(name);
      setNewYear("");
      setNewYearError("");
      setShowAddYear(false);
      toast.success("Financial year added");
    } catch (err) {
      setNewYearError(err instanceof Error ? err.message : "Couldn't add financial year.");
    } finally {
      setAddingYear(false);
    }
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
        description="Pick a financial year and enter the budget titles."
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
                  onChange={(v) => field.onChange(v ?? "")}
                  clearable={false}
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
                  <p className="mt-1 text-xs text-color-muted">No open financial years yet. Add one below.</p>
                )}
                {periods && !showAddYear && (
                  <button
                    type="button"
                    className="mt-1 flex items-center gap-1 text-xs text-primary hover:underline"
                    onClick={() => setShowAddYear(true)}
                  >
                    <Plus className="size-3" /> Add new financial year
                  </button>
                )}
                {showAddYear && (
                  <div className="mt-2 flex items-start gap-2">
                    <div className="flex-1">
                      <input
                        autoFocus
                        value={newYear}
                        placeholder="e.g. 2027-2028"
                        onChange={(e) => {
                          setNewYear(e.target.value);
                          setNewYearError("");
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            void addYear(field.onChange);
                          }
                        }}
                        className="h-9 w-full rounded-md border border-base bg-surface px-3 text-sm text-ink"
                      />
                      {newYearError && <p className="mt-1 text-xs text-destructive">{newYearError}</p>}
                      <p className="mt-1 text-xs text-color-muted">Runs 1 July – 30 June.</p>
                    </div>
                    <AppButton type="button" disabled={addingYear} onClick={() => void addYear(field.onChange)}>
                      Add
                    </AppButton>
                    <AppButton
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowAddYear(false);
                        setNewYear("");
                        setNewYearError("");
                      }}
                    >
                      Cancel
                    </AppButton>
                  </div>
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