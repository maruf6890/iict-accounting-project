import { nextId } from "./id";
import { UserAccount, UserFormValues } from "./types";

export function emptyFormValues(): UserFormValues {
  return {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    role: "Accountant",
    permissions: [],
    profilePhoto: [],
    signature: [],
  };
}

/** Seeds the edit modal from an existing user. Password is intentionally left blank. */
export function userToFormValues(user: UserAccount): UserFormValues {
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    password: "",
    role: user.role,
    permissions: user.permissions,
    profilePhoto: [],
    signature: [],
  };
}

/**
 * Converts submitted form values into a UserAccount. When `existing` is
 * passed (edit mode) and no new photo/signature was uploaded, the previous
 * URLs are kept rather than cleared.
 */
export function formValuesToUser(values: UserFormValues, existing?: UserAccount): UserAccount {
  return {
    id: existing?.id ?? nextId("user"),
    firstName: values.firstName,
    lastName: values.lastName,
    email: values.email,
    phone: values.phone,
    role: values.role,
    permissions: values.permissions,
    profilePhotoUrl: values.profilePhoto?.[0]?.previewUrl ?? existing?.profilePhotoUrl,
    signatureUrl: values.signature?.[0]?.previewUrl ?? existing?.signatureUrl,
  };
}
