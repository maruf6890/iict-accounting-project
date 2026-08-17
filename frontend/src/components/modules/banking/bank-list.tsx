"use client";
import { DataTable } from "@/components/base/data-table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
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
        {
          header: "Bank Name",
          accessor: (r) => (
            <Link href={`/banking/${r.bankId}`} className="font-medium text-primary hover:underline">
              {r.bankName}
            </Link>
          ),
        },
        { header: "Bank Code", accessor: (r) => r.bankCode },
        {
          header: "Status",
          accessor: (r) => (r.status === "ACTIVE" ? <Badge>Active</Badge> : <Badge variant="secondary">Inactive</Badge>),
        },
      ]}
    />
  );
}
