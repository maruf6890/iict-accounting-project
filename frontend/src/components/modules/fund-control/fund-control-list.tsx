"use client";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/base/data-table";
import type { FundControl, User } from "@/lib/types";

export function FundControlList({
  rows,
  employees,
  onEdit,
  onDelete,
  loading,
}: {
  rows: FundControl[];
  employees: User[];
  onEdit: (row: FundControl) => void;
  onDelete: (row: FundControl) => void;
  loading?: boolean;
}) {
  return (
    <DataTable
      rows={rows}
      loading={loading}
      getRowId={(r) => r.fundControlId}
      onEdit={onEdit}
      onDelete={onDelete}
      emptyMessage="No fund controls yet. Add one to get started."
      columns={[
        { header: "Code", accessor: (r) => r.code },
        { header: "Fund Control Name", accessor: (r) => <span className="font-medium">{r.fundControlName}</span> },
        {
          header: "Cost Center",
          accessor: (r) => <Badge variant="outline">{r.costCenterMode === "ALLOCATION" ? "Allocation" : "None"}</Badge>,
        },
        {
          header: "P&D",
          accessor: (r) => (r.isPlanningAndDevelopment ? <Badge>Yes</Badge> : <span className="text-muted">—</span>),
        },
        {
          header: "Employees",
          accessor: (r) =>
            r.assignedEmployeeIds.length
              ? r.assignedEmployeeIds.map((id) => employees.find((e) => e.userId === id)?.fullName ?? id).join(", ")
              : "—",
        },
        {
          header: "Status",
          accessor: (r) => (r.isActive ? <Badge>Active</Badge> : <Badge variant="secondary">Inactive</Badge>),
        },
      ]}
    />
  );
}
