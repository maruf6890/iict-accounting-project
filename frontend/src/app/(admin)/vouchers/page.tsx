"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { VoucherList } from "@/components/modules/vouchers/voucher-list";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { voucherApi, fundControlApi } from "@/lib/api";
import type { FundControl, Voucher } from "@/lib/types";

export default function VouchersPage() {
  const router = useRouter();
  const [rows, setRows] = React.useState<Voucher[]>([]);
  const [fundControls, setFundControls] = React.useState<FundControl[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [deleting, setDeleting] = React.useState<Voucher | undefined>();
  const [submitting, setSubmitting] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const [v, fc] = await Promise.all([voucherApi.list(), fundControlApi.list()]);
    setRows(v);
    setFundControls(fc);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleDelete() {
    if (!deleting) return;
    setSubmitting(true);
    try {
      await voucherApi.remove(deleting.voucherId);
      setDeleting(undefined);
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Vouchers"
        description="Payment, Receive, Adjustment and Transfer vouchers."
        actionLabel="Add Voucher"
        onAction={() => router.push("/vouchers/new")}
      />
      <VoucherList
        rows={rows}
        fundControls={fundControls}
        loading={loading}
        onEdit={(row) => router.push(`/vouchers/${row.voucherId}`)}
        onDelete={(row) => setDeleting(row)}
      />
      <DeleteDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(undefined)}
        itemName={deleting?.voucherNo}
        loading={submitting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
