"use client";

import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BudgetStatus } from "@/lib/api";

/** A rejection shows while the budget is rejected, and after it goes back to draft, until it is submitted again. */
export const hasRejection = (status: BudgetStatus, rejectedAt: string | null) =>
  status === "REJECTED" || (status === "DRAFT" && !!rejectedAt);

const NO_REASON = "No reason was given.";

interface RejectionNoticeProps {
  reason: string | null;
  rejectedAt?: string | null;
  /** A shorter, single-line look for the edit page. */
  compact?: boolean;
  /** The director rejected it themself, so the message speaks to them rather than to the preparer. */
  byYou?: boolean;
  /** The next step for the preparer, as a button, so it doesn't hide in the menu. */
  action?: { label: string; onClick: () => void };
}

export function RejectionNotice({ reason, rejectedAt, compact, byYou, action }: RejectionNoticeProps) {
  const date = rejectedAt ? new Date(rejectedAt).toLocaleDateString() : null;
  return (
    <div
      role="alert"
      className={`flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 text-destructive ${
        compact ? "px-3 py-2 text-xs" : "mb-3 px-4 py-3 text-sm"
      }`}
    >
      <XCircle className={`shrink-0 ${compact ? "mt-0.5 size-3.5" : "mt-0.5 size-4"}`} />
      <div className="min-w-0">
        <p className="font-semibold">
          {byYou ? "You rejected this budget" : "The director rejected this budget"}
          {date ? ` on ${date}` : ""}.
        </p>
        <p className="break-words whitespace-pre-line">{reason?.trim() || NO_REASON}</p>
        {!compact && (
          <p className="mt-1 text-xs opacity-80">
            {byYou
              ? "It goes back to the accountant, who can fix it and submit it again."
              : "Move it back to draft to fix it, then submit it for approval again."}
          </p>
        )}
        {action && !compact && (
          <Button type="button" size="sm" variant="outline" className="mt-2 border-destructive/40 bg-background" onClick={action.onClick}>
            {action.label}
          </Button>
        )}
      </div>
    </div>
  );
}
