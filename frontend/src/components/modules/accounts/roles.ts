import { Role } from "./types";

export const ROLE_LABEL: Record<Role, string> = {
  director: "Director",
  accountant: "Accountant",
  guest: "Guest",
};

export const ROLE_DESCRIPTION: Record<Role, string> = {
  director: "Sees everything, creates users, approves or rejects budgets. Cannot create budgets.",
  accountant: "Creates and edits budgets, income and expenses, and manages users.",
  guest: "Read-only. Can see approved budgets and nothing else.",
};

/** Roles that can be handed out: there is only one director, created by the system. */
export const ROLE_OPTIONS: { label: string; value: Role }[] = (["accountant", "guest"] as Role[]).map((value) => ({
  label: ROLE_LABEL[value],
  value,
}));
