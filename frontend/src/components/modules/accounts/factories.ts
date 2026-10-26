import { UserAccount, UserFormValues } from "./types";

export function emptyFormValues(): UserFormValues {
  return {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    jobTitle: "",
    password: "",
    role: "accountant",
    isActive: true,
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
    jobTitle: user.jobTitle,
    password: "",
    role: user.role,
    isActive: user.isActive,
    permissions: user.permissions,
    profilePhoto: [],
    signature: [],
  };
}
