import { UserAccount, UserFormValues } from "./types";

export function emptyFormValues(): UserFormValues {
  return {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    jobTitle: "",
    password: "",
    confirmPassword: "",
    role: "accountant",
    isActive: true,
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
    confirmPassword: "",
    role: user.role,
    isActive: user.isActive,
  };
}
