"use client";
import * as React from "react";
import { PageHeader } from "@/components/layout/page-header";
import { VoucherConfigurationList } from "@/components/modules/voucher-configuration/voucher-configuration-list";
import { VoucherConfigurationForm } from "@/components/modules/voucher-configuration/voucher-configuration-form";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { voucherConfigurationApi, fundControlApi, accountingPeriodApi } from "@/lib/api";
import type { AccountingPeriod, FundControl, VoucherConfiguration } from "@/lib/types";
import type { VoucherConfigurationFormValues } from "@/lib/schemas";

export default function VoucherConfigurationPage() {
  const [rows, setRows] = React.useState<VoucherConfiguration[]>([]);
  const [fundControls, setFundControls] = React.useState<FundControl[]>([]);
  const [periods, setPeriods] = React.useState<AccountingPeriod[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<VoucherConfiguration | undefined>();
  const [deleting, setDeleting] = React.useState<VoucherConfiguration | undefined>();
  const [submitting, setSubmitting] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const [vc, fc, p] = await Promise.all([voucherConfigurationApi.list(), fundControlApi.list(), accountingPeriodApi.list()]);
    setRows(vc);
    setFundControls(fc);
    setPeriods(p);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(values: VoucherConfigurationFormValues) {
    setSubmitting(true);
    try {
      if (editing) await voucherConfigurationApi.update(editing.voucherConfigId, values);
      else await voucherConfigurationApi.create(values);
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
      await voucherConfigurationApi.remove(deleting.voucherConfigId);
      setDeleting(undefined);
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Voucher Configuration"
        description="Numbering rules for Payment, Receive, Adjustment and Transfer vouchers."
        actionLabel="Add Configuration"
        onAction={() => {
          setEditing(undefined);
          setFormOpen(true);
        }}
      />
      <VoucherConfigurationList
        rows={rows}
        fundControls={fundControls}
        periods={periods}
        loading={loading}
        onEdit={(row) => {
          setEditing(row);
          setFormOpen(true);
        }}
        onDelete={(row) => setDeleting(row)}
      />
      <VoucherConfigurationForm
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editing}
        fundControls={fundControls}
        periods={periods}
        submitting={submitting}
        onSubmit={handleSubmit}
      />
      <DeleteDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(undefined)}
        itemName={deleting ? `${deleting.transactionType} / ${deleting.voucherType}` : undefined}
        loading={submitting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
