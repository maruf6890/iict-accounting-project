"use client";
import { DataTable } from "@/components/base/data-table";
import type { BankAccount, BankBranch, ChartOfAccount, FundControl } from "@/lib/types";

export function BankAccountList({
  rows,
  branches,
  fundControls,
  chartOfAccounts,
  onEdit,
  onDelete,
  loading,
}: {
  rows: BankAccount[];
  branches: BankBranch[];
  fundControls: FundControl[];
  chartOfAccounts: ChartOfAccount[];
  onEdit: (row: BankAccount) => void;
  onDelete: (row: BankAccount) => void;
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
        { header: "Account Number", accessor: (r) => r.accountNumber },
        { header: "Branch", accessor: (r) => branches.find((b) => b.branchId === r.branchId)?.branchName ?? "—" },
        { header: "Fund Control", accessor: (r) => fundControls.find((f) => f.fundControlId === r.fundControlId)?.fundControlName ?? "—" },
        {
          header: "Chart Of Account",
          accessor: (r) => {
            const coa = chartOfAccounts.find((a) => a.accountId === r.chartOfAccountId);
            return coa ? `${coa.accountCode} — ${coa.accountHead}` : "—";
          },
        },
      ]}
    />
  );
}
