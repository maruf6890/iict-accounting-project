"use client";
import * as React from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { AccountingPeriodList } from "@/components/modules/accounting-periods/accounting-period-list";
import { AccountingPeriodForm } from "@/components/modules/accounting-periods/accounting-period-form";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { LoadError } from "@/components/base/load-error";
import { accountingPeriodApi } from "@/lib/api";
import { usePermissions } from "@/lib/use-permissions";
import type { AccountingPeriod } from "@/lib/types";
import type { AccountingPeriodFormValues } from "@/lib/schemas";
import PageWrapper from "@/components/base/PageWrapper";

export default function AccountingPeriodsPage() {
  const { canEdit } = usePermissions();
  const [rows, setRows] = React.useState<AccountingPeriod[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<unknown>(null);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<AccountingPeriod | undefined>();
  const [deleting, setDeleting] = React.useState<AccountingPeriod | undefined>();
  const [submitting, setSubmitting] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      setRows(await accountingPeriodApi.list());
      setLoadError(null);
    } catch (err) {
      setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(values: AccountingPeriodFormValues) {
    setSubmitting(true);
    try {
      if (editing) await accountingPeriodApi.update(editing.periodId, values);
      else await accountingPeriodApi.create(values);
      toast.success(editing ? "Period updated" : "Period created");
      setFormOpen(false);
      setEditing(undefined);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setSubmitting(true);
    try {
      await accountingPeriodApi.remove(deleting.periodId);
      toast.success("Period deleted");
      setDeleting(undefined);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageWrapper>
      <PageHeader
        title="Accounting Periods"
        description="Fiscal years and their start and end dates."
        actionLabel="Add Period"
        onAction={
          canEdit
            ? () => {
                setEditing(undefined);
                setFormOpen(true);
              }
            : undefined
        }
      />
      {loadError ? (
        <LoadError error={loadError} onRetry={load} />
      ) : (
      <AccountingPeriodList
        rows={rows}
        loading={loading}
        onEdit={
          canEdit
            ? (row) => {
                setEditing(row);
                setFormOpen(true);
              }
            : undefined
        }
        onDelete={canEdit ? (row) => setDeleting(row) : undefined}
      />
      )}
      <AccountingPeriodForm open={formOpen} onOpenChange={setFormOpen} initial={editing} submitting={submitting} onSubmit={handleSubmit} />
      <DeleteDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(undefined)}
        itemName={deleting?.yearName}
        loading={submitting}
        onConfirm={handleDelete}
      />
   
    </PageWrapper>
  );
}
