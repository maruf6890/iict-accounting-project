"use client";

import * as React from "react";
import { TextInputField } from "@/components/base/text-input-field";
import {
  resetPasswordSchema,
  getFieldErrors,
  type ResetPasswordFormValues,
} from "@/schemas/auth.schema";

const emptyValues: ResetPasswordFormValues = { password: "", confirmPassword: "" };

interface ResetPasswordFormProps {
  /** Reset token from the emailed link (usually a URL query param). */
  token: string;
  onSubmit: (values: ResetPasswordFormValues, token: string) => Promise<void>;
}

export function ResetPasswordForm({ token, onSubmit }: ResetPasswordFormProps) {
  const [values, setValues] = React.useState<ResetPasswordFormValues>(emptyValues);
  const [errors, setErrors] = React.useState<Partial<Record<keyof ResetPasswordFormValues, string>>>({});
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const setField = <K extends keyof ResetPasswordFormValues>(
    key: K,
    value: ResetPasswordFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const result = getFieldErrors(resetPasswordSchema, values);
    if (!result.success) {
      setErrors(result.errors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(result.data, token);
      setDone(true);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "This reset link has expired. Request a new one."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <p className="text-sm text-ink">
        Your password has been reset. You can now sign in with your new password.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <TextInputField
        title="New Password"
        required
        type="password"
        tip="At least 8 characters, one uppercase letter, one number"
        value={values.password}
        error={errors.password}
        onChange={(v) => setField("password", (v as string) ?? "")}
      />

      <TextInputField
        title="Confirm New Password"
        required
        type="password"
        value={values.confirmPassword}
        error={errors.confirmPassword}
        onChange={(v) => setField("confirmPassword", (v as string) ?? "")}
      />

      {serverError && (
        <div className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {serverError}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "Resetting…" : "Reset password"}
      </button>
    </form>
  );
}
