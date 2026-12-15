"use client";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/base/data-table";
import type { AccountingPeriod } from "@/lib/types";
import { toBnDigits } from "@/lib/bn";

export function AccountingPeriodList({
  rows,
  onEdit,
  onDelete,
  loading,
}: {
  rows: AccountingPeriod[];
  onEdit?: (row: AccountingPeriod) => void;
  onDelete?: (row: AccountingPeriod) => void;
  loading?: boolean;
}) {
  return (
    <DataTable
      rows={rows}
      loading={loading}
      getRowId={(r) => r.periodId}
      onEdit={onEdit}
      onDelete={onDelete}
      emptyMessage="No accounting periods yet."
      columns={[
        { header: "Year", accessor: (r) => <span className="font-medium">{toBnDigits(r.yearName)}</span> },
        { header: "Start", accessor: (r) => toBnDigits(r.periodStart) },
        { header: "End", accessor: (r) => toBnDigits(r.periodEnd) },
        { header: "Status", accessor: (r) => (r.isClosed ? <Badge variant="secondary">Closed</Badge> : <Badge variant="secondary">Open</Badge>) },
      ]}
    />
  );
}
