import { Permission, Role, UploadedFile } from "@/components/accounts";

// ---------------------------------------------------------------------------
// Types for the User Profile module (self-service: "my account"), as
// distinct from the Accounts module (admin manages everyone). Role and
// Permission are read-only here — reused from the accounts module rather
// than redeclared, since they're the same underlying concepts.
// ---------------------------------------------------------------------------

export interface ProfileData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: Role;
  permissions: Permission[];
  profilePhotoUrl?: string;
  signatureUrl?: string;
  password: string;
}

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

export interface ActivityEntry {
  id: string;
  action: string;
  timestamp: string;
  detail?: string;
}

export type { UploadedFile };
