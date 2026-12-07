// ---------------------------------------------------------------------------
// Types for the Accounts module: user list + create/edit modal.
// Users come from the backend (/api/v1/users); roles match the backend's values.
// ---------------------------------------------------------------------------

import type { AppUser, UserRole } from "@/lib/api";

export type Role = UserRole;
export type UserAccount = AppUser;

export interface UserFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  jobTitle: string;
  /** Empty string in edit mode means "keep the current password". */
  password: string;
  confirmPassword: string;
  role: Role;
  isActive: boolean;
}
