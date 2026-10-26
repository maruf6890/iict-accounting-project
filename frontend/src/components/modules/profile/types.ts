import type { ActivityEntry, BackendUser } from "@/lib/api";
import type { Permission, Role, UploadedFile } from "../accounts/types";

// ---------------------------------------------------------------------------
// Types for the User Profile module (self-service: "my account"), as
// distinct from the Accounts module (admin manages everyone). Role and
// Permission are read-only here — reused from the accounts module rather
// than redeclared, since they're the same underlying concepts.
// ---------------------------------------------------------------------------

/** The signed-in user, as returned by GET /api/v1/auth/me. */
export type ProfileData = BackendUser;

export interface ProfileInfoValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export interface ChangePasswordValues {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export type { ActivityEntry, Permission, Role, UploadedFile };
