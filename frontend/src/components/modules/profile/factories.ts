import { ChangePasswordValues, ProfileData, ProfileInfoValues } from "./types";

export function profileToInfoValues(profile: ProfileData): ProfileInfoValues {
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    email: profile.email,
    phone: profile.phone,
  };
}

export function emptyChangePasswordValues(): ChangePasswordValues {
  return { currentPassword: "", newPassword: "", confirmPassword: "" };
}
