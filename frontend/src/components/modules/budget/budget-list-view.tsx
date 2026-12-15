"use client";

import { useCallback, useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { toast } from "sonner";
import { AddBudgetModal, type CreateBudgetInput } from "./components/add-budget-modal";
import BudgetListTable, { type BudgetRowAction } from "./components/budget-list-table";
import type { BudgetListItem, BudgetModule } from "@/lib/types/budget";
import { authApi, budgetApi } from "@/lib/api";
import { useRole } from "@/lib/use-role";
import { EmptyState } from "@/components/base/EmptyState";
import { PageHeader } from "@/components/base/PageHeader";
import PageWrapper from "@/components/base/PageWrapper";
import { LoadError } from "@/components/base/load-error";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { downloadBlob } from "@/lib/budget/download";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { AppButton } from "@/components/base/AppButton";
import { CONFIRM_COPY, confirmCopyFor, type Confirmable } from "../budgets/budget-actions";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

interface BudgetListViewProps {
  module: BudgetModule;
}

export function BudgetListView({ module }: BudgetListViewProps) {
  const { canEdit, canApprove } = useRole();
  const [budgets, setBudgets] = useState<BudgetListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [confirming, setConfirming] = useState<{ item: BudgetListItem; action: Confirmable } | null>(null);
  const [rejecting, setRejecting] = useState<BudgetListItem | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setBudgets(await budgetApi.list());
      setLoadError(null);
    } catch (err) {
      setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(input: CreateBudgetInput) {
    try {
      await budgetApi.create({ title: input.title, titleBn: input.titleBn, financialYear: input.financialYear });
      toast.success("Budget created");
      await load();
      return true;
    } catch (err) {
      toast.error(errorMessage(err));
      return false;
    }
  }

  async function handleDuplicate(item: BudgetListItem) {
    setDuplicatingId(item.id);
    try {
      const copy = await budgetApi.duplicate(item.id);
      toast.success(`Created "${copy.title}" as a draft`);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDuplicatingId(null);
    }
  }

  async function handleDownload(item: BudgetListItem) {
    setDownloadingId(item.id);
    try {
      downloadBlob(await budgetApi.pdf(item.id), `${item.title}.pdf`);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDownloadingId(null);
    }
  }

  function handleAction(item: BudgetListItem, action: BudgetRowAction) {
    if (action === "reject") {
      setRejectReason("");
      setRejecting(item);
    } else {
      setConfirming({ item, action });
    }
  }

  async function runConfirmed() {
    if (!confirming) return;
    const { item, action } = confirming;
    setBusy(true);
    try {
      if (action === "delete") await budgetApi.remove(item.id);
      else await budgetApi.transition(item.id, action);
      toast.success(CONFIRM_COPY[action].done);
      setConfirming(null);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function reject() {
    if (!rejecting) return;
    setBusy(true);
    try {
      await budgetApi.transition(rejecting.id, "reject", rejectReason.trim() || undefined);
      toast.success("Budget sent back as rejected");
      setRejecting(null);
      setRejectReason("");
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const copy = confirming ? confirmCopyFor(confirming.action, !authApi.currentUser()?.signatureUrl) : null;

  return (
    <PageWrapper>
      <PageHeader
        title="Budgets"
        description="Manage your income and expense budgets for the current and upcoming financial years."
        actions={canEdit && <AddBudgetModal module={module} onCreate={handleCreate} />}
      />

      {loading ? (
        <p className="text-sm text-color-muted">Loading…</p>
      ) : loadError ? (
        <LoadError error={loadError} onRetry={load} />
      ) : budgets.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No budgets yet"
          description={
            canEdit
              ? "Create a budget for a financial year, then fill in its income and expenditure."
              : "Budgets will appear here once they've been created."
          }
        />
      ) : (
        <BudgetListTable
          items={budgets}
          onDownload={handleDownload}
          onDuplicate={canEdit ? handleDuplicate : undefined}
          duplicatingId={duplicatingId}
          onAction={handleAction}
          canEdit={canEdit}
          canApprove={canApprove}
          downloadingId={downloadingId}
        />
      )}

      <DeleteDialog
        open={!!confirming}
        onOpenChange={(o) => !o && setConfirming(null)}
        title={copy?.title}
        description={copy?.description}
        itemName={confirming?.action === "delete" ? confirming.item.title : undefined}
        confirmLabel={copy?.label}
        loading={busy}
        onConfirm={runConfirmed}
      />

      <Modal
        open={!!rejecting}
        onOpenChange={(o) => !o && setRejecting(null)}
        title="Reject budget"
        description="The budget goes back to its authors, who can revise and resubmit it."
        width="480px"
        footer={
          <div className="flex justify-end gap-2">
            <AppButton type="button" variant="outline" onClick={() => setRejecting(null)}>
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
    </PageWrapper>
  );
}
