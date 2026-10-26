import { Role } from "./types";

export const ROLE_LABEL: Record<Role, string> = {
  director: "Director",
  officer: "Officer",
  accountant: "Accountant",
  teacher: "Teacher",
  guest: "Guest",
};

export const ROLE_OPTIONS: { label: string; value: Role }[] = (
  ["accountant", "officer", "teacher", "director", "guest"] as Role[]
).map((value) => ({ label: ROLE_LABEL[value], value }));
