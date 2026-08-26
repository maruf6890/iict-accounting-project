import { Permission } from "./types";

export const PERMISSION_OPTIONS: {
  value: Permission;
  label: string;
  description: string;
}[] = [
  { value: "audit_log", label: "Audit Log", description: "View the system's audit trail" },
  {
    value: "manage_user",
    label: "Manage Users",
    description: "Create, edit, and remove accounts",
  },
  {
    value: "edit_budget",
    label: "Edit Budget",
    description: "Create and modify budget line items",
  },
  {
    value: "audit_budget_bills",
    label: "Audit Budget & Bills",
    description: "Review and approve budget entries and bills",
  },
];
