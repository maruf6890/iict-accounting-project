"use client";

import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import type { ResetPasswordFormValues } from "@/schemas/auth.schema";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") ?? "";

  const handleReset = async (values: ResetPasswordFormValues, resetToken: string) => {
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, token: resetToken }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message ?? "This reset link has expired. Request a new one.");
    }
    setTimeout(() => router.push("/login"), 2000);
  };

  if (!token) {
    return (
      <AuthCard title="Invalid link" subtitle="This password reset link is missing or malformed.">
        <p className="text-sm text-muted">
          Request a new reset link from the{" "}
          <a href="/forgot-password" className="font-medium text-primary hover:underline">
            forgot password
          </a>{" "}
          page.
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Reset password" subtitle="Choose a new password for your account.">
      <ResetPasswordForm token={token} onSubmit={handleReset} />
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordContent />
    </Suspense>
  );
}
