"use client";
import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { SwitchField } from "@/components/base/switch-field";
import { SelectField } from "@/components/base/select-field";
import { Button } from "@/components/ui/button";
import { fundControlSchema, type FundControlFormValues } from "@/lib/schemas";
import type { FundControl, User } from "@/lib/types";

export function FundControlForm({
  open,
  onOpenChange,
  initial,
  employees,
  onSubmit,
  submitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: FundControl;
  employees: User[];
  onSubmit: (values: FundControlFormValues) => void;
  submitting?: boolean;
}) {
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FundControlFormValues>({
    resolver: zodResolver(fundControlSchema),
    defaultValues: initial ?? {
      code: "",
      fundControlName: "",
      remarks: "",
      isPlanningAndDevelopment: false,
      costCenterMode: "NONE",
      isActive: true,
      assignedEmployeeIds: [],
    },
  });

  React.useEffect(() => {
    if (open) {
      reset(
        initial ?? {
          code: "",
          fundControlName: "",
          remarks: "",
          isPlanningAndDevelopment: false,
          costCenterMode: "NONE",
          isActive: true,
          assignedEmployeeIds: [],
        }
      );
    }
  }, [open, initial, reset]);

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={initial ? "Edit Fund Control" : "Add Fund Control"}
      description="Define a fund and who can post vouchers against it."
      width="560px"
      footer={
        <>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="fund-control-form" disabled={submitting}>
            {initial ? "Save changes" : "Create fund control"}
          </Button>
        </>
      }
    >
      <form id="fund-control-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Controller
          name="code"
          control={control}
          render={({ field }) => (
            <TextInputField title="Code" required value={field.value} onChange={field.onChange} tip={errors.code?.message} />
          )}
        />
        <Controller
          name="fundControlName"
          control={control}
          render={({ field }) => (
            <TextInputField
              title="Fund Control Name"
              required
              value={field.value}
              onChange={field.onChange}
              tip={errors.fundControlName?.message}
            />
          )}
        />
        <Controller
          name="remarks"
          control={control}
          render={({ field }) => (
            <TextInputField title="Remarks" type="textarea" value={field.value} onChange={field.onChange} />
          )}
        />
        <Controller
          name="costCenterMode"
          control={control}
          render={({ field }) => (
            <SelectField
              title="Cost Center Allocation"
              options={[
                { label: "Allocation", value: "ALLOCATION" },
                { label: "None", value: "NONE" },
              ]}
              value={field.value}
              onChange={(v) => field.onChange(v as string)}
            />
          )}
        />
        <Controller
          name="assignedEmployeeIds"
          control={control}
          render={({ field }) => (
            <SelectField
              title="Assign Employees"
              subtitle="Employees allowed to post vouchers under this fund"
              multiple
              options={employees.map((e) => ({ label: e.fullName, value: String(e.userId) }))}
              value={field.value.map(String)}
              onChange={(v) => field.onChange((v as string[]).map(Number))}
            />
          )}
        />
        <Controller
          name="isPlanningAndDevelopment"
          control={control}
          render={({ field }) => (
            <SwitchField
              title="Planning And Development"
              subtitle="Mark this fund as a Planning & Development project"
              checked={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <Controller
          name="isActive"
          control={control}
          render={({ field }) => (
            <SwitchField title="Active" subtitle="Inactive funds are hidden from voucher entry" checked={field.value} onChange={field.onChange} />
          )}
        />
      </form>
    </Modal>
  );
}
