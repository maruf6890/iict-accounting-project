"use client";
import { DataTable } from "@/components/base/data-table";
import type { Bank } from "@/lib/types";

export function BankList({
  rows,
  onEdit,
  onDelete,
  loading,
}: {
  rows: Bank[];
  onEdit: (row: Bank) => void;
  onDelete: (row: Bank) => void;
  loading?: boolean;
}) {
  return (
    <DataTable
      rows={rows}
      loading={loading}
      getRowId={(r) => r.bankId}
      onEdit={onEdit}
      onDelete={onDelete}
      emptyMessage="No banks yet."
      columns={[
        { header: "Bank Name", accessor: (r) => <span className="font-medium">{r.bankName}</span> },
        { header: "Bank Code", accessor: (r) => r.bankCode },
      ]}
    />
  );
}
