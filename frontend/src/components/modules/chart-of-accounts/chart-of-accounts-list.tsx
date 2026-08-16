"use client";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/base/data-table";
import type { ChartOfAccount } from "@/lib/types";

export function ChartOfAccountsList({
  rows,
  onEdit,
  onDelete,
  loading,
}: {
  rows: ChartOfAccount[];
  onEdit: (row: ChartOfAccount) => void;
  onDelete: (row: ChartOfAccount) => void;
  loading?: boolean;
}) {
  return (
    <DataTable
      rows={rows}
      loading={loading}
      getRowId={(r) => r.accountId}
      onEdit={onEdit}
      onDelete={onDelete}
      emptyMessage="No accounts yet for this fund."
      columns={[
        { header: "Code", accessor: (r) => r.accountCode },
        {
          header: "Account Head",
          accessor: (r) => (
            <span style={{ paddingLeft: `${(r.accountLevel - 1) * 16}px` }} className="font-medium">
              {r.accountHead}
            </span>
          ),
        },
        { header: "Group", accessor: (r) => r.accountGroup ?? "—" },
        { header: "UGC Code", accessor: (r) => r.ugcCode ?? "—" },
        {
          header: "Control Head",
          accessor: (r) => (r.isControlHead ? <Badge variant="outline">Control</Badge> : "—"),
        },
        {
          header: "Opening Balance",
          accessor: (r) => r.openingBalance.toLocaleString(undefined, { minimumFractionDigits: 2 }),
          className: "text-right",
        },
      ]}
    />
  );
}
