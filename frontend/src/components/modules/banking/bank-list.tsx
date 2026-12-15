"use client";
import { toBnDigits } from "@/lib/bn";
import { DataTable } from "@/components/base/data-table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import type { Bank } from "@/lib/types";

export function BankList({
  rows,
  onEdit,
  onDelete,
  loading,
  emptyMessage = "No banks yet.",
}: {
  rows: Bank[];
  onEdit?: (row: Bank) => void;
  onDelete?: (row: Bank) => void;
  loading?: boolean;
  emptyMessage?: string;
}) {
  return (
    <DataTable
      rows={rows}
      loading={loading}
      getRowId={(r) => r.bankId}
      onEdit={onEdit}
      onDelete={onDelete}
      emptyMessage={emptyMessage}
      columns={[
        {
          header: "Bank Name",
          accessor: (r) => (
            <Link href={`/banking/${r.bankId}`} className="font-medium text-black hover:underline">
              {r.bankName}
            </Link>
          ),
        },
        { header: "Bank Code", accessor: (r) => toBnDigits(r.bankCode) },
        {
          header: "Status",
          accessor: (r) =>
            r.status === "ACTIVE" ? (
              <Badge className="bg-green-100 text-green-800">Active</Badge>
            ) : (
              <Badge variant="secondary">Inactive</Badge>
            ),
        },
      ]}
    />
  );
}
