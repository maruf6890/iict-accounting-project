import type { BudgetStatus } from "@/lib/api";

export const BUDGET_STATUS_LABEL: Record<BudgetStatus, string> = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  ARCHIVED: "Archived",
};

export const BUDGET_STATUS_CLASS: Record<BudgetStatus, string> = {
  DRAFT: "bg-amber-100 text-amber-800",
  SUBMITTED: "bg-blue-100 text-blue-800",
  APPROVED: "bg-green-100 text-green-800",
  REJECTED: "bg-red-100 text-red-800",
  ARCHIVED: "bg-slate-200 text-slate-700",
};

/** Only drafts can be edited or deleted (enforced by the backend too). */
export const isEditable = (status: BudgetStatus) => status === "DRAFT";
