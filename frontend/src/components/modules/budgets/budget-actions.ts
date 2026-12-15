import type { BudgetStatus } from "@/lib/api";

/** Actions that ask for confirmation before they run. */
export type Confirmable = "submit" | "approve" | "archive" | "delete" | "revise";

export const CONFIRM_COPY: Record<Confirmable, { title: string; description: string; label: string; done: string }> = {
  submit: {
    title: "Submit for approval",
    description: "The budget will be locked for editing until it's approved or sent back.",
    label: "Submit",
    done: "Budget submitted for approval",
  },
  approve: {
    title: "Approve budget",
    description: "The budget becomes final and can't be edited. Your signature is added to the PDF.",
    label: "Approve",
    done: "Budget approved",
  },
  archive: { title: "Archive budget", description: "Archived budgets are read-only and can't be changed again.", label: "Archive", done: "Budget archived" },
  revise: { title: "Back to draft", description: "The budget becomes editable again so it can be corrected and resubmitted.", label: "Back to draft", done: "Budget is a draft again" },
  delete: { title: "Delete budget", description: "This draft budget and everything in it will be removed.", label: "Delete", done: "Budget deleted" },
};

/** Confirm text, warning when the user has no signature uploaded (the PDF then shows the name only). */
export function confirmCopyFor(action: Confirmable, missingSignature: boolean) {
  const base = CONFIRM_COPY[action];
  if (!missingSignature) return base;
  if (action === "approve")
    return {
      ...base,
      description:
        "The budget becomes final and can't be edited. You haven't uploaded a signature, so the PDF will show your name only. You can upload one on your Profile page first.",
    };
  if (action === "submit")
    return {
      ...base,
      description:
        "The budget will be locked for editing until it's approved or sent back. You haven't uploaded a signature, so the PDF will show your name only under \"Prepared by\". You can upload one on your Profile page first.",
    };
  return base;
}

export interface AllowedActions {
  edit: boolean;
  submit: boolean;
  delete: boolean;
  approve: boolean;
  reject: boolean;
  revise: boolean;
  archive: boolean;
}

/** Which workflow actions a user may take on a budget in a given status. */
export function allowedActions(status: BudgetStatus, { canEdit, canApprove }: { canEdit: boolean; canApprove: boolean }): AllowedActions {
  const draft = status === "DRAFT" && canEdit;
  const submitted = status === "SUBMITTED" && canApprove;
  return {
    edit: draft,
    // Drafts are only visible to their creator, so this is the creator submitting.
    submit: draft,
    delete: draft,
    approve: submitted,
    reject: submitted,
    revise: status === "REJECTED" && canEdit,
    archive: status !== "ARCHIVED" && status !== "APPROVED" && canEdit,
  };
}
