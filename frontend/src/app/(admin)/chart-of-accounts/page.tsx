"use client";
import * as React from "react";
import { PageHeader } from "@/components/layout/page-header";
import { SelectField } from "@/components/base/select-field";
import { ChartOfAccountsList } from "@/components/modules/chart-of-accounts/chart-of-accounts-list";
import { ChartOfAccountsForm } from "@/components/modules/chart-of-accounts/chart-of-accounts-form";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { chartOfAccountsApi, fundControlApi } from "@/lib/api";
import type { ChartOfAccount, FundControl } from "@/lib/types";
import type { ChartOfAccountFormValues } from "@/lib/schemas";

export default function ChartOfAccountsPage() {
  const [fundControls, setFundControls] = React.useState<FundControl[]>([]);
  const [fundControlId, setFundControlId] = React.useState<string | undefined>();
  const [rows, setRows] = React.useState<ChartOfAccount[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ChartOfAccount | undefined>();
  const [deleting, setDeleting] = React.useState<ChartOfAccount | undefined>();
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    fundControlApi.list().then((fc) => {
      setFundControls(fc);
      if (fc.length) setFundControlId(String(fc[0].fundControlId));
    });
  }, []);

  const load = React.useCallback(async () => {
    setLoading(true);
    const items = await chartOfAccountsApi.list(fundControlId ? Number(fundControlId) : undefined);
    setRows(items);
    setLoading(false);
  }, [fundControlId]);

  React.useEffect(() => {
    if (fundControlId) load();
  }, [fundControlId, load]);

  async function handleSubmit(values: ChartOfAccountFormValues) {
    setSubmitting(true);
    try {
      if (editing) await chartOfAccountsApi.update(editing.accountId, values);
      else await chartOfAccountsApi.create(values);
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
      await chartOfAccountsApi.remove(deleting.accountId);
      setDeleting(undefined);
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Chart of Accounts"
        description="Asset, Liabilities, Income and Expense account trees for the selected fund."
        actionLabel="Add Account"
        onAction={() => {
          setEditing(undefined);
          setFormOpen(true);
        }}
      />
      <div className="mb-4 max-w-xs">
        <SelectField
          title="Fund Control"
          searchable
          options={fundControls.map((f) => ({ label: f.fundControlName, value: String(f.fundControlId) }))}
          value={fundControlId}
          onChange={(v) => setFundControlId(v as string)}
        />
      </div>
      <ChartOfAccountsList
        rows={rows}
        loading={loading}
        onEdit={(row) => {
          setEditing(row);
          setFormOpen(true);
        }}
        onDelete={(row) => setDeleting(row)}
      />
      <ChartOfAccountsForm
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editing}
        fundControls={fundControls}
        parentOptions={rows}
        submitting={submitting}
        onSubmit={handleSubmit}
      />
      <DeleteDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(undefined)}
        itemName={deleting?.accountHead}
        loading={submitting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
