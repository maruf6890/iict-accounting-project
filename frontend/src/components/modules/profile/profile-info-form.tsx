"use client";

import { FormEvent, useEffect, useState } from "react";
import { TextInputField } from "@/components/base/text-input-field";
import { Button } from "@/components/ui/button";
import { useSaveStatus } from "./use-save-status";
import { ProfileInfoValues } from "./types";
import { AppButton } from "@/components/base/AppButton";

interface ProfileInfoFormProps {
  initialValues: ProfileInfoValues;
  onSave: (values: ProfileInfoValues) => void | Promise<void>;
}

export function ProfileInfoForm({ initialValues, onSave }: ProfileInfoFormProps) {
  const [values, setValues] = useState<ProfileInfoValues>(initialValues);
  const { status, run } = useSaveStatus();

  useEffect(() => setValues(initialValues), [initialValues]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    run(() => onSave(values));
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-base bg-surface p-4"
    >
      <div className="text-sm font-semibold text-color-base">Profile Information</div>

      <div className="grid grid-cols-2 gap-3">
        <TextInputField
          title="First Name"
          required
          value={values.firstName}
          onChange={(v) => setValues((s) => ({ ...s, firstName: (v as string) ?? "" }))}
        />
        <TextInputField
          title="Last Name"
          required
          value={values.lastName}
          onChange={(v) => setValues((s) => ({ ...s, lastName: (v as string) ?? "" }))}
        />
      </div>

      <TextInputField
        title="Email"
        type="email"
        required
        value={values.email}
        onChange={(v) => setValues((s) => ({ ...s, email: (v as string) ?? "" }))}
      />

      <TextInputField
        title="Phone Number"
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
          onClick={handleSubmit}
        >
          Save changes
        </AppButton>
        {status === "saved" && <span className="text-xs text-color-muted">Saved</span>}
      </div>
    </form>
  );
}
