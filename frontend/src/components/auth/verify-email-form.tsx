"use client";

import * as React from "react";
import { OtpInput } from "@/components/auth/otp-input";
import { verifyEmailSchema, getFieldErrors, type VerifyEmailFormValues } from "@/schemas/auth.schema";

const RESEND_COOLDOWN_SECONDS = 60;

interface VerifyEmailFormProps {
  email: string;
  onSubmit: (values: VerifyEmailFormValues) => Promise<void>;
  onResend: () => Promise<void>;
}

export function VerifyEmailForm({ email, onSubmit, onResend }: VerifyEmailFormProps) {
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [resending, setResending] = React.useState(false);
  const [cooldown, setCooldown] = React.useState(0);

  React.useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const result = getFieldErrors(verifyEmailSchema, { code } satisfies VerifyEmailFormValues);
    if (!result.success) {
      setError(result.errors.code);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(result.data);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "That code didn't work. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setServerError(null);
    try {
      await onResend();
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Couldn't resend the code.");
    } finally {
      setResending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      <p className="text-sm text-muted-foreground">
        We sent a 6-digit code to <span className="font-medium text-ink">{email}</span>
      </p>

      <OtpInput
        value={code}
        onChange={(v) => {
          setCode(v);
          setError(undefined);
        }}
        error={error}
        disabled={submitting}
      />

      {serverError && (
        <div className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {serverError}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || code.length !== 6}
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "Verifying…" : "Verify email"}
      </button>

      <button
        type="button"
        onClick={handleResend}
        disabled={resending || cooldown > 0}
        className="text-sm font-medium text-primary hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
      >
        {cooldown > 0 ? `Resend code in ${cooldown}s` : resending ? "Resending…" : "Resend code"}
      </button>
    </form>
  );
}
