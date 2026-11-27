"use client";

import * as React from "react";
import { Mail } from "lucide-react";
import { TextInputField } from "@/components/base/text-input-field";
import {
  forgotPasswordSchema,
  getFieldErrors,
  type ForgotPasswordFormValues,
} from "@/schemas/auth.schema";

const emptyValues: ForgotPasswordFormValues = { email: "" };

interface ForgotPasswordFormProps {
  onSubmit: (values: ForgotPasswordFormValues) => Promise<void>;
}

export function ForgotPasswordForm({ onSubmit }: ForgotPasswordFormProps) {
  const [values, setValues] = React.useState<ForgotPasswordFormValues>(emptyValues);
  const [error, setError] = React.useState<string | undefined>();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const result = getFieldErrors(forgotPasswordSchema, values);
    if (!result.success) {
      setError(result.errors.email);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(result.data);
      setSent(true);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3 py-2 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-section">
          <Mail className="h-5 w-5 text-muted-foreground" />
        </div>
        <p className="text-sm text-ink">
          If an account exists for <span className="font-medium">{values.email}</span>, we&apos;ve
          sent reset instructions.
        </p>
        <p className="text-xs text-muted-foreground">Check your inbox and spam folder.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <TextInputField
        title="Email"
        required
        type="email"
        subtitle="We'll send a password reset link to this address"
        value={values.email}
        error={error}
        onChange={(v) => {
          setValues({ email: (v as string) ?? "" });
          setError(undefined);
        }}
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
        {submitting ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}
