"use client";

import * as React from "react";
import Link from "next/link";
import { TextInputField } from "@/components/base/text-input-field";
import { SwitchField } from "@/components/base/switch-field";
import { loginSchema, getFieldErrors, type LoginFormValues } from "@/schemas/auth.schema";
import { AppButton } from "@/components/base/AppButton";

const emptyValues: LoginFormValues = { email: "", password: "", rememberMe: false };

interface LoginFormProps {
  /** Called with validated values. Throw (or reject) to surface a server error. */
  onSubmit: (values: LoginFormValues) => Promise<void>;
}

export function LoginForm({ onSubmit }: LoginFormProps) {
  const [values, setValues] = React.useState<LoginFormValues>(emptyValues);
  const [errors, setErrors] = React.useState<Partial<Record<keyof LoginFormValues, string>>>({});
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const setField = <K extends keyof LoginFormValues>(key: K, value: LoginFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const result = getFieldErrors(loginSchema, values);
    if (!result.success) {
      setErrors(result.errors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(result.data);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <TextInputField
        title="Email"
        required
        type="email"
        value={values.email}
        error={errors.email}
        onChange={(v) => setField("email", (v as string) ?? "")}
      />

      <TextInputField
        title="Password"
        required
        type="password"
        value={values.password}
        error={errors.password}
        onChange={(v) => setField("password", (v as string) ?? "")}
      />

      <div className="flex items-center justify-between gap-4">
        <SwitchField
          title="Remember me"
          className="flex-1 ml-1"
          checked={values.rememberMe ?? false}
          onChange={(v) => setField("rememberMe", v)}
        />
        <Link href="/forgot-password" className="shrink-0 text-sm font-medium text-primary hover:underline">
          Forgot password?
        </Link>
      </div>

      {serverError && (
        <div className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {serverError}
        </div>
      )}

      {/* <button
        type="submit"
        disabled={submitting}
        className="mt-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "Signing in…" : "Sign in"}
      </button> */}
      <AppButton
        size="sm"
        className="w-full"
        loading={submitting}
        disabled={submitting}
        onClick={handleSubmit}
      >
        Sign in
      </AppButton>
    </form>
  );
}
