// ---------------------------------------------------------------------------
// Types for the Accounts module: user list + create/edit modal.
// Users come from the backend (/api/v1/users); roles and permission codes
// match the backend's values.
// ---------------------------------------------------------------------------

import type { AppUser, PermissionCode, UserRole } from "@/lib/api";

export type Role = UserRole;
export type Permission = PermissionCode;
export type UserAccount = AppUser;

/** Minimal shape matching FileUploadField's `UploadedFile` from the base component guide. */
export interface UploadedFile {
  id: string;
  file: File;
  previewUrl?: string;
}

export interface UserFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  jobTitle: string;
  /** Empty string in edit mode means "keep the current password". */
  password: string;
  role: Role;
  isActive: boolean;
  permissions: Permission[];
  profilePhoto?: UploadedFile[];
  signature?: UploadedFile[];
  /** Edit mode: remove the stored photo/signature on save. */
  removePhoto?: boolean;
  removeSignature?: boolean;
}
