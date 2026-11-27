"use client";

import { FormEvent, useState } from "react";
import { TextInputField } from "@/components/base/text-input-field";
import { emptyChangePasswordValues } from "./factories";
import { ChangePasswordValues } from "./types";
import { useSaveStatus } from "./use-save-status";
import { AppButton } from "@/components/base/AppButton";

interface ChangePasswordFormProps {
  onSave: (values: ChangePasswordValues) => void | Promise<void>;
}

export function ChangePasswordForm({ onSave }: ChangePasswordFormProps) {
  const [values, setValues] = useState<ChangePasswordValues>(emptyChangePasswordValues());
  const [error, setError] = useState<string | null>(null);
  const { status, run } = useSaveStatus();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!values.currentPassword) {
      setError("Enter your current password.");
      return;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(values.newPassword)) {
      setError("Use at least 8 characters with upper and lower case letters and a number.");
      return;
    }
    if (values.newPassword !== values.confirmPassword) {
      setError("New password and confirmation don't match.");
      return;
    }

    run(async () => {
      await onSave(values);
      setValues(emptyChangePasswordValues());
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-xl border border-base bg-surface p-4"
    >
      <div>
        <div className="text-sm font-semibold text-color-base">Change Password</div>
        <p className="text-xs text-color-muted">
          At least 8 characters with upper and lower case letters and a number. You&apos;ll be signed out
          everywhere and asked to sign in again.
        </p>
      </div>

      <TextInputField
        title="Current Password"
        type="password"
        required
        value={values.currentPassword}
        onChange={(v) => setValues((s) => ({ ...s, currentPassword: (v as string) ?? "" }))}
      />
      <TextInputField
        title="New Password"
        type="password"
        required
        value={values.newPassword}
        onChange={(v) => setValues((s) => ({ ...s, newPassword: (v as string) ?? "" }))}
      />
      <TextInputField
        title="Confirm New Password"
        type="password"
        required
        value={values.confirmPassword}
        onChange={(v) => setValues((s) => ({ ...s, confirmPassword: (v as string) ?? "" }))}
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      <div className="flex items-center gap-2">
        {/* <Button type="submit" disabled={status === "saving"}>
          {status === "saving" ? "Updating..." : "Update password"}
        </Button> */}
        <AppButton
          type="submit"
          loading={status === "saving"}
          disabled={status === "saving"}
        >
          Update password
        </AppButton>

        {status === "saved" && (
          <span className="text-xs text-color-muted">Password updated</span>
        )}
      </div>
    </form>
  );
}
