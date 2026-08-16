"use client";
import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { SwitchField } from "@/components/base/switch-field";
import { Button } from "@/components/ui/button";
import { costCentreSchema, type CostCentreFormValues } from "@/lib/schemas";
import type { CostCentre } from "@/lib/types";

const DEFAULTS: CostCentreFormValues = { code: "", name: "", isInstitute: false, paAmount: 0, remarks: "" };

export function CostCentreForm({
  open,
  onOpenChange,
  initial,
  onSubmit,
  submitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: CostCentre;
  onSubmit: (values: CostCentreFormValues) => void;
  submitting?: boolean;
}) {
  const { handleSubmit, control, reset, formState: { errors } } = useForm<CostCentreFormValues>({
    resolver: zodResolver(costCentreSchema),
    defaultValues: initial ?? DEFAULTS,
  });

  React.useEffect(() => {
    if (open) reset(initial ?? DEFAULTS);
  }, [open, initial, reset]);

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={initial ? "Edit Cost Centre" : "Add Cost Centre"}
      width="480px"
      footer={
        <>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="cost-centre-form" disabled={submitting}>
            {initial ? "Save changes" : "Create cost centre"}
          </Button>
        </>
      }
    >
      <form id="cost-centre-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Controller
          name="code"
          control={control}
          render={({ field }) => <TextInputField title="Code" required value={field.value} onChange={field.onChange} tip={errors.code?.message} />}
        />
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <TextInputField title="Cost Center / Institute Name" required value={field.value} onChange={field.onChange} tip={errors.name?.message} />
          )}
        />
        <Controller
          name="paAmount"
          control={control}
          render={({ field }) => <TextInputField title="PA Amount" type="number" value={field.value} onChange={(v) => field.onChange(Number(v) || 0)} />}
        />
        <Controller
          name="remarks"
          control={control}
          render={({ field }) => <TextInputField title="Remarks" type="textarea" value={field.value} onChange={field.onChange} />}
        />
        <Controller
          name="isInstitute"
          control={control}
          render={({ field }) => <SwitchField title="Is Institute" checked={field.value} onChange={field.onChange} />}
        />
      </form>
    </Modal>
  );
}
