"use client";

import * as React from "react";
import Link from "next/link";
import { TextInputField } from "@/components/base/text-input-field";
import { loginSchema, getFieldErrors, type LoginFormValues } from "@/schemas/auth.schema";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const emptyValues: LoginFormValues = { email: "", password: "" };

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
        placeholder="name@sust.edu"
        value={values.email}
        error={errors.email}
        onChange={(v) => setField("email", (v as string) ?? "")}
      />

      <div className="flex flex-col gap-1">
        <TextInputField
          title="Password"
          required
          type="password"
          value={values.password}
          error={errors.password}
          onChange={(v) => setField("password", (v as string) ?? "")}
        />
        <Link href="/forgot-password" className="self-end text-xs text-primary hover:underline">
          Forgot password?
        </Link>
      </div>

      {serverError && (
        <div role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {serverError}
        </div>
      )}

      <Button type="submit" className="mt-1 h-10 w-full" disabled={submitting}>
        {submitting && <Loader2 className="size-4 animate-spin" />}
        {submitting ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
