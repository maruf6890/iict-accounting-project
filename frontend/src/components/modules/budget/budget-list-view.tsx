"use client";

import { useCallback, useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { toast } from "sonner";
import { AddBudgetModal, type CreateBudgetInput } from "./components/add-budget-modal";
import BudgetListTable from "./components/budget-list-table";
import type { BudgetListItem, BudgetModule } from "@/lib/types/budget";
import { budgetApi } from "@/lib/api";
import { useRole } from "@/lib/use-role";
import { EmptyState } from "@/components/base/EmptyState";
import { PageHeader } from "@/components/base/PageHeader";
import PageWrapper from "@/components/base/PageWrapper";
import { LoadError } from "@/components/base/load-error";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { downloadBlob } from "@/lib/budget/download";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

interface BudgetListViewProps {
  module: BudgetModule;
}

export function BudgetListView({ module }: BudgetListViewProps) {
  const { canEdit } = useRole();
  const [budgets, setBudgets] = useState<BudgetListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [deleting, setDeleting] = useState<BudgetListItem | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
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

  async function handleDelete() {
    if (!deleting) return;
    setDeletingBusy(true);
    try {
      await budgetApi.remove(deleting.id);
      toast.success("Budget deleted");
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDeletingBusy(false);
    }
  }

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
          onDelete={canEdit ? setDeleting : undefined}
          downloadingId={downloadingId}
        />
      )}

      <DeleteDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        itemName={deleting?.title}
        loading={deletingBusy}
        onConfirm={handleDelete}
      />
    </PageWrapper>
  );
}
