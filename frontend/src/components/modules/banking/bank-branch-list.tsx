"use client";
import { DataTable } from "@/components/base/data-table";
import type { Bank, BankBranch } from "@/lib/types";

export function BankBranchList({
  rows,
  banks,
  onEdit,
  onDelete,
  loading,
}: {
  rows: BankBranch[];
  banks: Bank[];
  onEdit: (row: BankBranch) => void;
  onDelete: (row: BankBranch) => void;
  loading?: boolean;
}) {
  return (
    <DataTable
      rows={rows}
      loading={loading}
      getRowId={(r) => r.branchId}
      onEdit={onEdit}
      onDelete={onDelete}
      emptyMessage="No branches yet."
      columns={[
        { header: "Bank", accessor: (r) => banks.find((b) => b.bankId === r.bankId)?.bankName ?? "—" },
        { header: "Branch Name", accessor: (r) => <span className="font-medium">{r.branchName}</span> },
        { header: "Address", accessor: (r) => r.address ?? "—" },
        { header: "Contact", accessor: (r) => r.contact ?? "—" },
        { header: "Email", accessor: (r) => r.email ?? "—" },
      ]}
    />
  );
}
