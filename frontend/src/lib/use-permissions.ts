"use client";

import { useEffect, useState } from "react";
import { authApi } from "@/lib/api";

const NONE = { canEdit: false, canManageUsers: false };

function read() {
  const user = authApi.currentUser();
  const director = user?.role === "director";
  return {
    /** Budgets, funds, account heads, banking and accounting periods. */
    canEdit: director || !!user?.permissions.includes("edit_budget"),
    /** User accounts and API keys. */
    canManageUsers: director || !!user?.permissions.includes("manage_user"),
  };
}

/**
 * What to show the signed-in user. Only use it under <AuthGuard>, which renders
 * nothing on the server, so the saved profile can be read on the first render.
 */
export function usePermissions() {
  const [permissions, setPermissions] = useState(() => (typeof window === "undefined" ? NONE : read()));

  useEffect(() => {
    const update = () => setPermissions(read());
    update();
    window.addEventListener("user-profile-updated", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("user-profile-updated", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return permissions;
}
