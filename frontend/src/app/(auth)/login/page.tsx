"use client";

import { useRouter } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";
import { authApi } from "@/lib/api";
import type { LoginFormValues } from "@/schemas/auth.schema";

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = async (values: LoginFormValues) => {
    await authApi.login(values.email, values.password);
    const next = new URLSearchParams(window.location.search).get("next");
    router.push(next?.startsWith("/") && !next.startsWith("//") ? next : "/");
  };

  return (
    <AuthCard title="Sign in" subtitle="Use your IICT account to continue.">
      <LoginForm onSubmit={handleLogin} />
    </AuthCard>
  );
}
