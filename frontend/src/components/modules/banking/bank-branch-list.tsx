"use client";
import { DataTable } from "@/components/base/data-table";
import Link from "next/link";
import type { BankBranch } from "@/lib/types";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function BankBranchList({
  rows,
  bankCode,
  onEdit,
  onDelete,
  loading,
}: {
  rows: BankBranch[];
  bankCode: string;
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
        {
          header: "Branch Name",
          accessor: (r) => (
            <Link href={`/banking/${bankCode}/${slugify(r.branchName)}`} className="font-medium text-primary hover:underline">
              {r.branchName}
            </Link>
          ),
        },
        { header: "Address", accessor: (r) => r.address ?? "—" },
        { header: "Contact", accessor: (r) => r.contact ?? "—" },
        { header: "Email", accessor: (r) => r.email ?? "—" },
      ]}
    />
  );
}
