"use client";
import * as React from "react";
import { PageHeader } from "@/components/layout/page-header";
import { SelectField } from "@/components/base/select-field";
import { DateTimeField } from "@/components/base/date-time-field";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { VoucherPostingList } from "@/components/modules/vouchers/voucher-posting-list";
import { voucherPostingApi } from "@/lib/api/voucher-posting";
import { fundControlApi } from "@/lib/api/fund-control";
import type { FundControl, TransactionType } from "@/lib/types";
import type { VoucherPosting, VoucherPostingFilter } from "@/lib/types/voucher-posting";

const TRANSACTION_TYPES: { label: string; value: TransactionType }[] = [
  { label: "Payment", value: "PAYMENT" },
  { label: "Receive", value: "RECEIVE" },
  { label: "Adjustment", value: "ADJUSTMENT" },
  { label: "Transfer", value: "TRANSFER" },
];

const ENTRY_MODES: { label: string; value: "Auto" | "Manual" | "All" }[] = [
  { label: "Auto", value: "Auto" },
  { label: "Manual", value: "Manual" },
  { label: "All", value: "All" },
];

export default function VoucherPostingPage() {
  const [fundControls, setFundControls] = React.useState<FundControl[]>([]);
  const [fundControlIds, setFundControlIds] = React.useState<string[]>([]);
  const [transactionType, setTransactionType] = React.useState<string | undefined>();
  const [voucherDateFrom, setVoucherDateFrom] = React.useState<Date>(new Date(new Date().getFullYear(), 0, 1));
  const [voucherDateTo, setVoucherDateTo] = React.useState<Date>(new Date());
  const [entryMode, setEntryMode] = React.useState<"Auto" | "Manual" | "All">("All");
  const [isPosted, setIsPosted] = React.useState(false);
  const [rows, setRows] = React.useState<VoucherPosting[]>([]);
  const [selected, setSelected] = React.useState<number[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [posting, setPosting] = React.useState(false);

  React.useEffect(() => {
    fundControlApi.list().then(setFundControls);
  }, []);

  const search = React.useCallback(async () => {
    setLoading(true);
    setSelected([]);
    try {
      const data = await voucherPostingApi.list({
        fundControlIds: fundControlIds.map(Number),
        transactionType: transactionType as TransactionType | undefined,
        voucherDateFrom: voucherDateFrom.toISOString().slice(0, 10),
        voucherDateTo: voucherDateTo.toISOString().slice(0, 10),
        entryMode,
        isPosted: isPosted ? true : undefined,
      });
      setRows(data);
    } finally {
      setLoading(false);
    }
  }, [fundControlIds, transactionType, voucherDateFrom, voucherDateTo, entryMode, isPosted]);

  React.useEffect(() => {
    search();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handlePost(action: "POST" | "UNPOST") {
    if (!selected.length) return;
    setPosting(true);
    try {
      if (action === "POST") await voucherPostingApi.post(selected);
      else await voucherPostingApi.unpost(selected);
      await search();
    } finally {
      setPosting(false);
    }
  }

  const selectedRows = rows.filter((r) => selected.includes(r.voucherId));
  const canPost = selectedRows.length > 0 && selectedRows.every((r) => !r.isPosted);
  const canUnpost = selectedRows.length > 0 && selectedRows.every((r) => r.isPosted);

  return (
    <div className="space-y-6">
      <PageHeader title="Voucher Posting" description="Review and post prepared vouchers to the ledger." />

      <div className="grid grid-cols-1 gap-4 rounded-lg border border-base bg-surface p-4 md:grid-cols-6">
        <div className="min-w-0">
          <SelectField
            title="Fund Control"
            multiple
            options={fundControls.map((f) => ({ label: f.fundControlName, value: String(f.fundControlId) }))}
            value={fundControlIds}
            onChange={(v) => setFundControlIds(v as string[])}
          />
        </div>
        <div className="min-w-0">
          <SelectField
            title="Transaction Type"
            options={TRANSACTION_TYPES}
            value={transactionType}
            onChange={(v) => setTransactionType(v as string)}
          />
        </div>
        <div className="min-w-0">
          <DateTimeField title="Voucher Date From" mode="date" value={voucherDateFrom} onChange={(v) => setVoucherDateFrom(v as Date)} />
        </div>
        <div className="min-w-0">
          <DateTimeField title="Voucher Date To" mode="date" value={voucherDateTo} onChange={(v) => setVoucherDateTo(v as Date)} />
        </div>
        <div className="min-w-0">
          <SelectField
            title="Entry Mode"
            options={ENTRY_MODES}
            value={entryMode}
            onChange={(v) => setEntryMode(v as "Auto" | "Manual" | "All")}
          />
        </div>
        <div className="flex min-w-0 flex-col justify-end gap-2">
          <label className="flex items-center gap-2 text-sm text-ink">
            <Checkbox checked={isPosted} onCheckedChange={(c) => setIsPosted(!!c)} />
            Is Posted
          </label>
        </div>
        <div className="flex items-end md:col-span-6">
          <Button onClick={search} disabled={loading}>{loading ? "Searching…" : "Search"}</Button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{selected.length} selected</p>
        <div className="flex gap-2">
          <Button variant="outline" disabled={!canUnpost || posting} onClick={() => handlePost("UNPOST")}>Unpost</Button>
          <Button disabled={!canPost || posting} onClick={() => handlePost("POST")}>{posting ? "Posting…" : "Post Selected"}</Button>
        </div>
      </div>



      <VoucherPostingList rows={rows} loading={loading} selected={selected} onSelectedChange={setSelected} />
    </div>
  );
}


