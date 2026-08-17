"use client";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Eye, Printer } from "lucide-react";
import { DataTable } from "@/components/base/data-table";
// import type { VoucherPosting } from "@/lib/types";
import type { VoucherPosting } from "@/lib/types/voucher-posting";

export function VoucherPostingList({
  rows,
  loading,
  selected,
  onSelectedChange,
  onViewDetails,
  onPrintPreview,
}: {
  rows: VoucherPosting[];
  loading?: boolean;
  selected: number[];
  onSelectedChange: (ids: number[]) => void;
  onViewDetails?: (row: VoucherPosting) => void;
  onPrintPreview?: (row: VoucherPosting) => void;
}) {
  function toggle(id: number, checked: boolean) {
    onSelectedChange(
      checked ? [...selected, id] : selected.filter((x) => x !== id),
    );
  }

  return (
    <DataTable
      rows={rows}
      loading={loading}
      getRowId={(r) => r.voucherId}
      emptyMessage="No vouchers match this filter."
      columns={[
        {
          header: "Select",
          accessor: (r) => (
            <Checkbox
              checked={selected.includes(r.voucherId)}
              onCheckedChange={(c) => toggle(r.voucherId, !!c)}
            />
          ),
        },
        { header: "Voucher No", accessor: (r) => r.voucherNo },
        {
          header: "Voucher Type",
          accessor: (r) => <Badge variant="outline">{r.voucherType}</Badge>,
        },
        { header: "Voucher Date", accessor: (r) => r.voucherDate },
        { header: "Posting Date", accessor: (r) => r.postingDate },
        { header: "Description", accessor: (r) => r.description ?? "—" },
        { header: "Pay To", accessor: (r) => r.payTo ?? "—" },
        {
          header: "Voucher Amount",
          accessor: (r) => r.voucherAmount.toLocaleString(),
        },
        {
          header: "Status",
          accessor: (r) =>
            r.isPosted ? (
              <Badge>Posted</Badge>
            ) : (
              <Badge variant="secondary">Unposted</Badge>
            ),
        },
        {
          header: "Details",
          accessor: (r) => (
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onViewDetails?.(r)}
            >
              <Eye className="h-4 w-4" />
            </Button>
          ),
        },
        {
          header: "Print Preview",
          accessor: (r) => (
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onPrintPreview?.(r)}
            >
              <Printer className="h-4 w-4" />
            </Button>
          ),
        },
      ]}
    />
  );
}
