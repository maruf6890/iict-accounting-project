"use client";
import * as React from "react";
import { PageHeader } from "@/components/layout/page-header";
import { AccountingPeriodList } from "@/components/modules/accounting-periods/accounting-period-list";
import { AccountingPeriodForm } from "@/components/modules/accounting-periods/accounting-period-form";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { accountingPeriodApi } from "@/lib/api";
import type { AccountingPeriod } from "@/lib/types";
import type { AccountingPeriodFormValues } from "@/lib/schemas";
import PageWrapper from "@/components/base/PageWrapper";

export default function AccountingPeriodsPage() {
  const [rows, setRows] = React.useState<AccountingPeriod[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<AccountingPeriod | undefined>();
  const [deleting, setDeleting] = React.useState<AccountingPeriod | undefined>();
  const [submitting, setSubmitting] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    setRows(await accountingPeriodApi.list());
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(values: AccountingPeriodFormValues) {
    setSubmitting(true);
    try {
      if (editing) await accountingPeriodApi.update(editing.periodId, values);
      else await accountingPeriodApi.create(values);
      setFormOpen(false);
      setEditing(undefined);
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setSubmitting(true);
    try {
      await accountingPeriodApi.remove(deleting.periodId);
      setDeleting(undefined);
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageWrapper>
      <PageHeader
        title="Accounting Periods"
        description="Fiscal years from 2017-18 through 2026-27."
        actionLabel="Add Period"
        onAction={() => {
          setEditing(undefined);
          setFormOpen(true);
        }}
      />
      <AccountingPeriodList
        rows={rows}
        loading={loading}
        onEdit={(row) => {
          setEditing(row);
          setFormOpen(true);
        }}
        onDelete={(row) => setDeleting(row)}
      />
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
