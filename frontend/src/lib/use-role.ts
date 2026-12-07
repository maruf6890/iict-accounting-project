"use client";

import { useEffect, useState } from "react";
import { authApi, type UserRole } from "@/lib/api";

interface RoleAccess {
  role: UserRole | null;
  /** Records and edits budgets, income, expenses, funds, banking and periods: accountants only. */
  canEdit: boolean;
  /** Approves or rejects submitted budgets: the director only. */
  canApprove: boolean;
  /** Creates and manages user accounts: director and accountant. */
  canManageUsers: boolean;
  /** Guests only see approved budgets. */
  isGuest: boolean;
}

const NONE: RoleAccess = { role: null, canEdit: false, canApprove: false, canManageUsers: false, isGuest: false };

export function accessFor(role: UserRole | null | undefined): RoleAccess {
  if (!role) return NONE;
  return {
    role,
    canEdit: role === "accountant",
    canApprove: role === "director",
    canManageUsers: role !== "guest",
    isGuest: role === "guest",
  };
}

function read() {
  return accessFor(authApi.currentUser()?.role);
}

/**
 * What to show the signed-in user, based on their role. Only use it under
 * <AuthGuard>, which renders nothing on the server, so the saved profile can be
 * read on the first render.
 */
export function useRole() {
  const [access, setAccess] = useState(() => (typeof window === "undefined" ? NONE : read()));

  useEffect(() => {
    const update = () => setAccess(read());
    update();
    window.addEventListener("user-profile-updated", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("user-profile-updated", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return access;
}
