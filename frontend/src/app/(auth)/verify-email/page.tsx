"use client";

import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { VerifyEmailForm } from "@/components/auth/verify-email-form";
import type { VerifyEmailFormValues } from "@/schemas/auth.schema";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get("email") ?? "";

  const handleVerify = async (values: VerifyEmailFormValues) => {
    const res = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, email }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message ?? "That code didn't work. Try again.");
    }
    router.push("/login");
  };

  const handleResend = async () => {
    const res = await fetch("/api/auth/resend-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message ?? "Couldn't resend the code.");
    }
  };

  if (!email) {
    return (
      <AuthCard title="Missing email" subtitle="We couldn't tell which account to verify.">
        <p className="text-sm text-muted">
          Return to{" "}
          <a href="/login" className="font-medium text-primary hover:underline">
            sign in
          </a>{" "}
          and try again.
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Verify your email">
      <VerifyEmailForm email={email} onSubmit={handleVerify} onResend={handleResend} />
    </AuthCard>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}
