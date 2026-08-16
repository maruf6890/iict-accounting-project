"use client";

import { useRouter } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";
import type { LoginFormValues } from "@/schemas/auth.schema";

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = async (values: LoginFormValues) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message ?? "Invalid email or password.");
    }
    router.push("/dashboard");
  };

  return (
    <AuthCard title="Sign in" subtitle="Access your IICT, SUST accounts dashboard.">
      <LoginForm onSubmit={handleLogin} />
    </AuthCard>
  );
}
