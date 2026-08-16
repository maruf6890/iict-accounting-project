"use client";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/base/data-table";
import type { AccountingPeriod, FundControl, VoucherConfiguration } from "@/lib/types";

export function VoucherConfigurationList({
  rows,
  fundControls,
  periods,
  onEdit,
  onDelete,
  loading,
}: {
  rows: VoucherConfiguration[];
  fundControls: FundControl[];
  periods: AccountingPeriod[];
  onEdit: (row: VoucherConfiguration) => void;
  onDelete: (row: VoucherConfiguration) => void;
  loading?: boolean;
}) {
  return (
    <DataTable
      rows={rows}
      loading={loading}
      getRowId={(r) => r.voucherConfigId}
      onEdit={onEdit}
      onDelete={onDelete}
      emptyMessage="No voucher configurations yet."
      columns={[
        { header: "Fund Control", accessor: (r) => fundControls.find((f) => f.fundControlId === r.fundControlId)?.fundControlName ?? "—" },
        { header: "Financial Year", accessor: (r) => periods.find((p) => p.periodId === r.periodId)?.yearName ?? "—" },
        { header: "Transaction Type", accessor: (r) => <Badge variant="outline">{r.transactionType}</Badge> },
        { header: "Voucher Type", accessor: (r) => r.voucherType },
        {
          header: "Numbering",
          accessor: (r) => `${r.prefix ?? ""}${r.separator ?? ""}${String(r.startingNo).padStart(r.numberLength, "0")}${r.suffix ?? ""}`,
        },
        { header: "Auto", accessor: (r) => (r.autoNumbering ? <Badge>On</Badge> : <Badge variant="secondary">Off</Badge>) },
      ]}
    />
  );
}
