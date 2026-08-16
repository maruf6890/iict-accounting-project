"use client";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/base/data-table";
import type { CostCentre } from "@/lib/types";

export function CostCentreList({
  rows,
  onEdit,
  onDelete,
  loading,
}: {
  rows: CostCentre[];
  onEdit: (row: CostCentre) => void;
  onDelete: (row: CostCentre) => void;
  loading?: boolean;
}) {
  return (
    <DataTable
      rows={rows}
      loading={loading}
      getRowId={(r) => r.costCentreId}
      onEdit={onEdit}
      onDelete={onDelete}
      emptyMessage="No cost centres yet."
      columns={[
        { header: "Code", accessor: (r) => r.code },
        { header: "Name", accessor: (r) => <span className="font-medium">{r.name}</span> },
        { header: "Type", accessor: (r) => (r.isInstitute ? <Badge>Institute</Badge> : <Badge variant="outline">Cost Center</Badge>) },
        { header: "PA Amount", accessor: (r) => r.paAmount.toLocaleString(undefined, { minimumFractionDigits: 2 }), className: "text-right" },
        { header: "Remarks", accessor: (r) => r.remarks ?? "—" },
      ]}
    />
  );
}
