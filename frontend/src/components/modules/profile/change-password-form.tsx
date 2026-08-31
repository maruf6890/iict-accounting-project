"use client";

import { FormEvent, useState } from "react";
import { TextInputField } from "@/components/base/text-input-field";
import { Button } from "@/components/ui/button";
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

    if (values.newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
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
      className="space-y-4 rounded-xl border border-base bg-surface p-4"
    >
      <div>
        <div className="text-sm font-semibold text-color-base">Change Password</div>
        <p className="text-xs text-color-muted">
          Choose a new password with at least 8 characters.
        </p>
      </div>

      {/*
        NOTE: same limitation as the accounts module — the base TextInputField
        has no native "password" type, so these render as plain text inputs.
        Swap for real password fields (or extend TextInputField with a
        "password" variant) before shipping to production.
      */}
      <TextInputField
        title="Current Password"
        type="text"
        required
        value={values.currentPassword}
        onChange={(v) => setValues((s) => ({ ...s, currentPassword: (v as string) ?? "" }))}
      />
      <TextInputField
        title="New Password"
        type="text"
        required
        value={values.newPassword}
        onChange={(v) => setValues((s) => ({ ...s, newPassword: (v as string) ?? "" }))}
      />
      <TextInputField
        title="Confirm New Password"
        type="text"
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
          onClick={handleSubmit}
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
