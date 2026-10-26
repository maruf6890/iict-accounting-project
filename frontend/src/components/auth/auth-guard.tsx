"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { authApi } from "@/lib/api";

/** Sends visitors without a backend session to /login. */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    if (!authApi.isLoggedIn()) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setReady(true);
    // Validates the session (refreshing it if needed) and keeps the sidebar profile current.
    authApi.me().catch(() => undefined);
  }, [router, pathname]);

  if (!ready) return null;
  return <>{children}</>;
}
