"use client";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/base/data-table";
import type { FundControl, Voucher } from "@/lib/types";

export function VoucherList({
  rows,
  fundControls,
  onEdit,
  onDelete,
  loading,
}: {
  rows: Voucher[];
  fundControls: FundControl[];
  onEdit: (row: Voucher) => void;
  onDelete: (row: Voucher) => void;
  loading?: boolean;
}) {
  return (
    <DataTable
      rows={rows}
      loading={loading}
      getRowId={(r) => r.voucherId}
      onEdit={onEdit}
      onDelete={onDelete}
      emptyMessage="No vouchers yet."
      columns={[
        { header: "Voucher No", accessor: (r) => <span className="font-medium">{r.voucherNo}</span> },
        { header: "Type", accessor: (r) => <Badge variant="outline">{r.transactionType}</Badge> },
        { header: "Date", accessor: (r) => r.voucherDate },
        { header: "Fund Control", accessor: (r) => fundControls.find((f) => f.fundControlId === r.fundControlId)?.fundControlName ?? "—" },
        { header: "Pay To / From", accessor: (r) => r.payTo ?? "—" },
        {
          header: "Amount",
          accessor: (r) => r.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 }),
          className: "text-right",
        },
        { header: "Posted", accessor: (r) => (r.isPosted ? <Badge>Posted</Badge> : <Badge variant="secondary">Draft</Badge>) },
      ]}
    />
  );
}
