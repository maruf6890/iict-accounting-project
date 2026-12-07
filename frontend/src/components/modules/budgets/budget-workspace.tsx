"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import PageWrapper from "@/components/base/PageWrapper";
import { LoadError } from "@/components/base/load-error";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { AppButton } from "@/components/base/AppButton";
import { Badge } from "@/components/ui/badge";
import { authApi, budgetApi, type BudgetStructure } from "@/lib/api";
import { accessFor } from "@/lib/use-role";
import { RejectionNotice, hasRejection } from "./rejection-notice";
import { PeriodYearsProvider, periodYearsOf } from "./period-years";
import { DEFAULT_OPENING_LABEL } from "./income_budget_form/opening-balance-card";
import { openBlob } from "@/lib/budget/download";
import { isMissingBudget } from "./missing";
import { BUDGET_STATUS_CLASS, BUDGET_STATUS_LABEL } from "../budget/status";
import { expenseTotals, incomeTotals, toExpenseDisplay, toIncomeDisplay } from "./api-mapping";
import { BudgetDetailActions, BudgetDetailView } from "./budget-detail-view";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

type Confirmable = "submit" | "approve" | "archive" | "delete" | "revise";

const CONFIRM_COPY: Record<Confirmable, { title: string; description: string; label: string; done: string }> = {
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

/** Income totals with the surplus brought forward added to each period. */
function withOpening(totals: ReturnType<typeof incomeTotals>, opening: Partial<Record<keyof typeof totals, number>> | null) {
  if (!opening) return totals;
  return Object.fromEntries(
    Object.entries(totals).map(([k, v]) => [k, { ...v, amount: v.amount + (opening[k as keyof typeof totals] ?? 0) }]),
  ) as typeof totals;
}

export function BudgetWorkspace({ budgetId }: { budgetId: string }) {
  const router = useRouter();
  const [data, setData] = useState<BudgetStructure | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [confirming, setConfirming] = useState<Confirmable | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [perms, setPerms] = useState({ canEdit: false, canAudit: false });

  const load = useCallback(async () => {
    try {
      setData(await budgetApi.structure(budgetId));
      setLoadError(null);
    } catch (err) {
      if (isMissingBudget(budgetId, err)) setNotFound(true);
      else setLoadError(err);
    }
  }, [budgetId]);

  useEffect(() => {
    const access = accessFor(authApi.currentUser()?.role);
    setPerms({ canEdit: access.canEdit, canAudit: access.canApprove });
    load();
  }, [load]);

  const display = useMemo(
    () =>
      data && {
        income: toIncomeDisplay(data.income),
        expense: toExpenseDisplay(data.expense),
        incomeTotals: withOpening(incomeTotals(data.income), data.openingBalance),
        opening: data.openingBalance
          ? { label: data.openingBalanceLabel || DEFAULT_OPENING_LABEL, amounts: data.openingBalance }
          : null,
        expenseTotals: expenseTotals(data.expense),
      },
    [data]
  );

  async function runAction(action: Confirmable) {
    setBusy(true);
    try {
      if (action === "delete") await budgetApi.remove(budgetId);
      else await budgetApi.transition(budgetId, action);
      toast.success(CONFIRM_COPY[action].done);
      setConfirming(null);
      if (action === "delete") router.push("/budget");
      else await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function reject() {
    setBusy(true);
    try {
      await budgetApi.transition(budgetId, "reject", rejectReason.trim() || undefined);
      toast.success("Budget sent back as rejected");
      setRejecting(false);
      setRejectReason("");
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function print() {
    const toastId = toast.loading("Preparing PDF…");
    try {
      openBlob(await budgetApi.pdf(budgetId));
      toast.dismiss(toastId);
    } catch (err) {
      toast.error(errorMessage(err), { id: toastId });
    }
  }

  if (notFound) {
    return (
      <PageWrapper>
        <p className="text-sm text-color-muted">
          This budget doesn&apos;t exist or was deleted.{" "}
          <Link href="/budget" className="text-primary hover:underline">
            Back to budgets
          </Link>
        </p>
      </PageWrapper>
    );
  }

  if (loadError && !data) {
    return (
      <PageWrapper>
        <LoadError error={loadError} onRetry={load} />
      </PageWrapper>
    );
  }

  if (!data || !display) {
    return (
      <PageWrapper>
        <p className="text-sm text-color-muted">Loading…</p>
      </PageWrapper>
    );
  }

  const { status } = data.budget;
  const { canEdit, canAudit } = perms;
  const actions: BudgetDetailActions = {
    onPrint: print,
    ...(status === "DRAFT" && canEdit
      ? {
          onEdit: (tab) => router.push(`/budget/${budgetId}/edit?tab=${tab ?? "details"}`),
          // Drafts are only visible to their creator, so this is the creator submitting.
          onSubmit: () => setConfirming("submit"),
          onDelete: () => setConfirming("delete"),
        }
      : {}),
    ...(status === "SUBMITTED" && canAudit
      ? { onApprove: () => setConfirming("approve"), onReject: () => setRejecting(true) }
      : {}),
    ...(status === "REJECTED" && canEdit ? { onRevise: () => setConfirming("revise") } : {}),
    ...(status !== "ARCHIVED" && status !== "APPROVED" && canEdit ? { onArchive: () => setConfirming("archive") } : {}),
  };

  const baseCopy = confirming ? CONFIRM_COPY[confirming] : null;
  // Submitting or approving without an uploaded signature still works; the PDF then shows the name only.
  const missingSignature = !authApi.currentUser()?.signatureUrl;
  const copy =
    confirming === "approve" && baseCopy && missingSignature
      ? {
          ...baseCopy,
          description:
            "The budget becomes final and can't be edited. You haven't uploaded a signature, so the PDF will show your name only. You can upload one on your Profile page first.",
        }
      : confirming === "submit" && baseCopy && missingSignature
        ? {
            ...baseCopy,
            description:
              "The budget will be locked for editing until it's approved or sent back. You haven't uploaded a signature, so the PDF will show your name only under \"Prepared by\". You can upload one on your Profile page first.",
          }
        : baseCopy;

  return (
    <>
      <PeriodYearsProvider years={periodYearsOf(data.budget.financialYear)}>
      <BudgetDetailView
        title={data.budget.title}
        subtitle={[data.budget.titleBn, `Financial year ${data.budget.financialYear}`].filter(Boolean).join(" · ")}
        badge={
          <Badge variant="outline" className={`border-transparent ${BUDGET_STATUS_CLASS[status]}`}>
            {BUDGET_STATUS_LABEL[status]}
          </Badge>
        }
        incomeGroups={display.income}
        expenseGroups={display.expense}
        incomeTotals={display.incomeTotals}
        opening={display.opening}
        notice={
          hasRejection(status, data.rejectedAt) ? (
            <RejectionNotice reason={data.rejectionReason} rejectedAt={data.rejectedAt}
              byYou={canAudit}
              action={
                actions.onRevise
                  ? { label: "Back to Draft to edit", onClick: actions.onRevise }
                  : actions.onEdit
                    ? { label: "Edit budget", onClick: () => actions.onEdit?.() }
                    : undefined
              }
            />
          ) : undefined
        }
        expenseTotals={display.expenseTotals}
        actions={actions}
      />
      </PeriodYearsProvider>

      <DeleteDialog
        open={!!confirming}
        onOpenChange={(o) => !o && setConfirming(null)}
        title={copy?.title}
        description={copy?.description}
        confirmLabel={copy?.label}
        loading={busy}
        onConfirm={() => (confirming ? runAction(confirming) : undefined)}
      />

      <Modal
        open={rejecting}
        onOpenChange={setRejecting}
        title="Reject budget"
        description="The budget goes back to its authors, who can revise and resubmit it."
        width="480px"
        footer={
          <div className="flex justify-end gap-2">
            <AppButton type="button" variant="outline" onClick={() => setRejecting(false)}>
              Cancel
            </AppButton>
            <AppButton type="button" loading={busy} onClick={reject}>
              Reject budget
            </AppButton>
          </div>
        }
      >
        <TextInputField
          title="Reason"
          type="textarea"
          placeholder="What needs to change?"
          value={rejectReason}
          onChange={(v) => setRejectReason(String(v ?? ""))}
        />
      </Modal>
    </>
  );
}
