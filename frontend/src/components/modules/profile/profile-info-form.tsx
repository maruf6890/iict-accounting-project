"use client";

import { FormEvent, useEffect, useState } from "react";
import { TextInputField } from "@/components/base/text-input-field";
import { useSaveStatus } from "./use-save-status";
import { ProfileInfoValues } from "./types";
import { AppButton } from "@/components/base/AppButton";

interface ProfileInfoFormProps {
  initialValues: ProfileInfoValues;
  onSave: (values: ProfileInfoValues) => void | Promise<void>;
}

export function ProfileInfoForm({ initialValues, onSave }: ProfileInfoFormProps) {
  const [values, setValues] = useState<ProfileInfoValues>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<"firstName" | "lastName" | "phone", string>>>({});
  const { status, run } = useSaveStatus();

  useEffect(() => setValues(initialValues), [initialValues]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!values.firstName.trim()) next.firstName = "First name is required";
    if (!values.lastName.trim()) next.lastName = "Last name is required";
    if (!values.phone.trim()) next.phone = "Phone number is required";
    setErrors(next);
    if (Object.keys(next).length) return;
    run(() => onSave(values));
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-xl border border-base bg-surface p-4"
    >
      <div className="text-sm font-semibold text-color-base">Profile Information</div>

      <div className="grid grid-cols-2 gap-3">
        <TextInputField
          title="First Name"
          error={errors.firstName}
          required
          value={values.firstName}
          onChange={(v) => setValues((s) => ({ ...s, firstName: (v as string) ?? "" }))}
        />
        <TextInputField
          title="Last Name"
          error={errors.lastName}
          required
          value={values.lastName}
          onChange={(v) => setValues((s) => ({ ...s, lastName: (v as string) ?? "" }))}
        />
      </div>

      <TextInputField
        title="Email"
        type="email"
        subtitle="You sign in with this. Ask an administrator to change it."
        disabled
        value={values.email}
      />

      <TextInputField
        title="Phone Number"
        error={errors.phone}
        required
        value={values.phone}
        onChange={(v) => setValues((s) => ({ ...s, phone: (v as string) ?? "" }))}
      />

      <div className="flex items-center gap-2">
        {/* <Button type="submit" disabled={status === "saving"}>
          {status === "saving" ? "Saving..." : "Save changes"}
        </Button> */}
        <AppButton
          type="submit"
          loading={status === "saving"}
          disabled={status === "saving"}
        >
          Save changes
        </AppButton>
        {status === "saved" && <span className="text-xs text-color-muted">Saved</span>}
      </div>
    </form>
  );
}
