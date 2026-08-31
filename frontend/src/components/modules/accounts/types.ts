// ---------------------------------------------------------------------------
// Types for the Accounts module: user list + create/edit modal.
// ---------------------------------------------------------------------------

export type Role = "Accountant" | "Teacher" | "Director" |"Officer";

export type Permission = "audit_log" | "manage_user" | "edit_budget" | "audit_budget_bills";

/** Minimal shape matching FileUploadField's `UploadedFile` from the base component guide. */
export interface UploadedFile {
  id: string;
  file: File;
  previewUrl?: string;
}

export interface UserAccount {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  jobPosition: string;
  role: Role;
  profilePhotoUrl?: string;
  signatureUrl?: string;
  permissions: Permission[];
}

export interface UserFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  jobPosition: string;
  /** Empty string in edit mode means "keep the current password". */
  password: string;
  role: Role;
  permissions: Permission[];
  profilePhoto?: UploadedFile[];
  signature?: UploadedFile[];
}
