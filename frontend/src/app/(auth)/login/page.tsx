"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";
import { authApi } from "@/lib/api";
import type { LoginFormValues } from "@/schemas/auth.schema";

/** Where to go after signing in: the page that asked for it, if it's on this site. */
function destination() {
  const next = new URLSearchParams(window.location.search).get("next");
  return next?.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    if (!authApi.isLoggedIn()) return;
    // Check with the server first, so an expired session still gets the form.
    authApi
      .me()
      .then(() => router.replace(destination()))
      .catch(() => undefined);
  }, [router]);

  const handleLogin = async (values: LoginFormValues) => {
    await authApi.login(values.email, values.password);
    router.push(destination());
  };

  return (
    <AuthCard title="Sign in" subtitle="Use your IICT account to continue.">
      <LoginForm onSubmit={handleLogin} />
    </AuthCard>
  );
}
