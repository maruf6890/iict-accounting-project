"use client";

import { toBnDigits, toEnDigits } from "@/lib/bn";
import * as React from "react";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { SwitchField } from "@/components/base/switch-field";
import { AppButton } from "@/components/base/AppButton";
import type { Fund, FundInput } from "@/lib/api";

const EMPTY: FundInput = { code: "", nameEn: "", nameBn: "", description: "", isActive: true };

const toInput = (fund?: Fund): FundInput =>
  fund
    ? {
        code: fund.code,
        nameEn: fund.nameEn,
        nameBn: fund.nameBn ?? "",
        description: fund.description ?? "",
        isActive: fund.isActive,
      }
    : EMPTY;

export function FundForm({
  open,
  onOpenChange,
  initial,
  submitting,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Fund;
  submitting?: boolean;
  onSubmit: (values: FundInput) => void;
}) {
  const [values, setValues] = React.useState<FundInput>(toInput(initial));
  const [errors, setErrors] = React.useState<Partial<Record<keyof FundInput, string>>>({});

  React.useEffect(() => {
    if (open) {
      setValues(toInput(initial));
      setErrors({});
    }
  }, [open, initial]);

  const set = <K extends keyof FundInput>(key: K, value: FundInput[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!values.code.trim()) next.code = "Code is required";
    if (!values.nameEn.trim()) next.nameEn = "Name is required";
    if (Object.keys(next).length) return setErrors(next);
    onSubmit({
      ...values,
      code: values.code.trim(),
      nameEn: values.nameEn.trim(),
      nameBn: values.nameBn?.trim() || null,
      description: values.description?.trim() || null,
    });
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={initial ? "Edit fund" : "Add fund"}
      description="Other systems identify a fund by its code, so change codes with care."
      width="520px"
      footer={
        <div className="flex justify-end gap-2">
          <AppButton type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </AppButton>
          <AppButton type="submit" form="fund-form" loading={submitting}>
            {initial ? "Save changes" : "Create fund"}
          </AppButton>
        </div>
      }
    >
      <form id="fund-form" noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
        <TextInputField
          title="Code"
          required
          placeholder="৭৮৭৫৪"
          value={toBnDigits(values.code)}
          error={errors.code}
          onChange={(v) => set("code", toEnDigits(String(v ?? "")))}
        />
        <TextInputField
          title="Name (English)"
          required
          placeholder="Further Development of SUST"
          value={values.nameEn}
          error={errors.nameEn}
          onChange={(v) => set("nameEn", String(v ?? ""))}
        />
        <TextInputField
          title="Name (Bangla)"
          value={values.nameBn ?? ""}
          onChange={(v) => set("nameBn", String(v ?? ""))}
        />
        <TextInputField
          title="Description"
          type="textarea"
          value={values.description ?? ""}
          onChange={(v) => set("description", String(v ?? ""))}
        />
        <SwitchField
          title="Active"
          subtitle="Inactive funds stay visible but can't be picked for new entries."
          checked={values.isActive}
          onChange={(checked) => set("isActive", checked)}
        />
      </form>
    </Modal>
  );
}
