"use client";
import { toBnDigits } from "@/lib/bn";
import { DataTable } from "@/components/base/data-table";
import type { BankAccount } from "@/lib/types";

export function BankAccountList({
  rows,
  onEdit,
  onDelete,
  loading,
}: {
  rows: BankAccount[];
  onEdit?: (row: BankAccount) => void;
  onDelete?: (row: BankAccount) => void;
  loading?: boolean;
}) {
  return (
    <DataTable
      rows={rows}
      loading={loading}
      getRowId={(r) => r.bankAccountId}
      onEdit={onEdit}
      onDelete={onDelete}
      emptyMessage="No bank accounts yet."
      columns={[
        { header: "Account Name", accessor: (r) => <span className="font-medium">{r.accountName}</span> },
        { header: "Account Number", accessor: (r) => <span className="font-mono text-xs">{r.accountNumber}</span> },
        {
          header: "Fund",
          accessor: (r) => (r.fund ? `${toBnDigits(r.fund.code)} · ${r.fund.name}` : "—"),
        },
        {
          header: "Account Head",
          accessor: (r) =>
            r.accountHead ? `${r.accountHead.code ? `${toBnDigits(r.accountHead.code)} · ` : ""}${r.accountHead.name}` : "—",
        },
      ]}
    />
  );
}
