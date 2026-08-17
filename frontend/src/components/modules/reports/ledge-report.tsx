"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Download, FileText, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/base/select-field";
import { DateTimeField } from "@/components/base/date-time-field";

import { ledgerFilterSchema, type LedgerFilterFormState } from "@/lib/schemas";
import {
    getAccountHeadOptions,
    getFinancialYearOptions,
    getFundControlOptions,
    getLedgerReport,
} from "@/lib/mock/store";
import type { LedgerReport } from "@/lib/types";
import { cn } from "@/lib/utils";

const financialYearOptions = getFinancialYearOptions();
const fundControlOptions = getFundControlOptions();

const defaultFilters: LedgerFilterFormState = {
    periodId: financialYearOptions.find((o) => o.label === "2023-2024")?.value,
    fundControlId: fundControlOptions[0]?.value,
    accountId: undefined,
    dateFrom: undefined,
    dateTo: undefined,
    reportFormat: "pdf",
};

function formatMoney(value: number) {
    return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function LedgerReportView() {
    const [isSearchOpen, setIsSearchOpen] = useState(true);
    const [filters, setFilters] = useState<LedgerFilterFormState>(defaultFilters);
    const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
    const [report, setReport] = useState<LedgerReport | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);

    const accountHeadOptions = useMemo(
        () => getAccountHeadOptions(filters.fundControlId ? Number(filters.fundControlId) : undefined),
        [filters.fundControlId]
    );

    function updateFilters<K extends keyof LedgerFilterFormState>(
        key: K,
        value: LedgerFilterFormState[K]
    ) {
        setFilters((prev) => {
            const next = { ...prev, [key]: value };
            // Account Head belongs to a Fund Control — reset it if the parent changed.
            if (key === "fundControlId") {
                next.accountId = undefined;
            }
            return next;
        });
        setErrors((prev) => ({ ...prev, [key]: undefined }));
    }

    function handlePreview() {
        const parsed = ledgerFilterSchema.safeParse(filters);
        if (!parsed.success) {
            const fieldErrors: Partial<Record<string, string>> = {};
            for (const issue of parsed.error.issues) {
                const key = issue.path[0] as string;
                if (!fieldErrors[key]) fieldErrors[key] = issue.message;
            }
            setErrors(fieldErrors);
            setReport(null);
            return;
        }

        setErrors({});
        setIsGenerating(true);
        // Simulated request latency — swap for a real fetch when the API is ready.
        setTimeout(() => {
            setReport(getLedgerReport(parsed.data));
            setIsGenerating(false);
        }, 300);
    }

    function handleExport() {
        if (!report) return;
        const header = ["Sl No", "Date", "Voucher No", "Particulars", "Debit", "Credit", "Balance"];
        const rows = report.entries.map((e) => [
            e.slNo || "",
            e.date,
            e.voucherNo,
            e.particulars,
            e.debit ? formatMoney(e.debit) : "",
            e.credit ? formatMoney(e.credit) : "",
            formatMoney(e.balance),
        ]);
        const csv = [header, ...rows]
            .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
            .join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `ledger-${report.accountCode}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    }

    return (
        <div className="space-y-6">
            {/* Search Parameter */}
            <div className="rounded-xl border-base border bg-surface">
                <button
                    type="button"
                    onClick={() => setIsSearchOpen((o) => !o)}
                    className="flex w-full items-center gap-2 px-6 py-4 text-left"
                >
                    {isSearchOpen ? (
                        <ChevronUp className="h-4 w-4 text-muted" />
                    ) : (
                        <ChevronDown className="h-4 w-4 text-muted" />
                    )}
                    <span className="text-sm font-medium text-base">Search Parameter</span>
                </button>

                {isSearchOpen && (
                    <div className="space-y-5 border-t border-base px-6 py-5">
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <div>
                                <SelectField
                                    title="Financial Year"
                                    required
                                    options={financialYearOptions}
                                    value={filters.periodId}
                                    onChange={(v) => updateFilters("periodId", v as string)}
                                />
                                {errors.periodId && <p className="mt-1 text-xs text-destructive">{errors.periodId}</p>}
                            </div>

                            <div>
                                <SelectField
                                    title="Fund Control"
                                    required
                                    searchable
                                    options={fundControlOptions}
                                    value={filters.fundControlId}
                                    onChange={(v) => updateFilters("fundControlId", v as string)}
                                />
                                {errors.fundControlId && (
                                    <p className="mt-1 text-xs text-destructive">{errors.fundControlId}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                            <div className="md:col-span-1">
                                <SelectField
                                    title="Account Head"
                                    required
                                    searchable
                                    options={accountHeadOptions}
                                    value={filters.accountId}
                                    onChange={(v) => updateFilters("accountId", v as string)}
                                />
                                {errors.accountId && <p className="mt-1 text-xs text-destructive">{errors.accountId}</p>}
                            </div>

                            <div>
                                <DateTimeField
                                    title="Date From"
                                    required
                                    mode="date"
                                    value={filters.dateFrom}
                                    onChange={(v) => updateFilters("dateFrom", v as Date)}
                                />
                                {errors.dateFrom && (
                                    <p className="mt-1 text-xs text-destructive">{errors.dateFrom}</p>
                                )}
                            </div>

                            <div>
                                <DateTimeField
                                    title="Date To"
                                    required
                                    mode="date"
                                    value={filters.dateTo}
                                    onChange={(v) => updateFilters("dateTo", v as Date)}
                                />
                                {errors.dateTo && <p className="mt-1 text-xs text-destructive">{errors.dateTo}</p>}
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-base pt-5">
                            <div className="flex items-center gap-5">
                                <span className="text-sm font-medium text-base">Report</span>
                                <label className="flex items-center gap-2 text-sm text-base">
                                    <input
                                        type="radio"
                                        name="reportFormat"
                                        className="accent-primary"
                                        checked={filters.reportFormat === "pdf"}
                                        onChange={() => updateFilters("reportFormat", "pdf")}
                                    />
                                    PDF
                                </label>
                                <label className="flex items-center gap-2 text-sm text-base">
                                    <input
                                        type="radio"
                                        name="reportFormat"
                                        className="accent-primary"
                                        checked={filters.reportFormat === "html"}
                                        onChange={() => updateFilters("reportFormat", "html")}
                                    />
                                    HTML
                                </label>
                            </div>

                            <div className="flex items-center gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={!report}
                                    onClick={handleExport}
                                    className="gap-2"
                                >
                                    <Download className="h-4 w-4" />
                                    Export
                                </Button>
                                <Button type="button" onClick={handlePreview} disabled={isGenerating} className="gap-2">
                                    <Search className="h-4 w-4" />
                                    {isGenerating ? "Generating…" : "Preview"}
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Report preview */}
            {report ? (
                <LedgerPrintout report={report} />
            ) : (
                <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-base bg-surface px-6 py-16 text-center">
                    <FileText className="h-8 w-8 text-muted" />
                    <p className="text-sm text-muted">
                        Choose a Financial Year, Fund Control, Account Head, and date range, then click{" "}
                        <span className="font-medium text-base">Preview</span> to generate the ledger.
                    </p>
                </div>
            )}
        </div>
    );
}

function LedgerPrintout({ report }: { report: LedgerReport }) {
    return (
        <div className="overflow-hidden rounded-xl border-base border bg-surface">
            <div className="max-h-[75vh] overflow-auto p-8">
                {/* Letterhead */}
                <div className="mb-6 flex items-start gap-4 border-b border-base pb-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-section text-lg font-semibold text-primary">
                        SU
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-base">
                            Shahjalal University of Science and Technology, Sylhet
                        </h2>
                        <p className="text-xs text-muted">
                            Kumargaon, Sylhet-3114, Phone No: PABX, Website: www.sust.edu, E-mail: registrar@sust.edu
                        </p>
                        <p className="mt-2 text-sm font-medium text-base">Ledger</p>
                    </div>
                </div>

                {/* Meta */}
                <div className="mb-4 grid grid-cols-1 gap-x-8 gap-y-1 text-sm text-base sm:grid-cols-2">
                    <p className="sm:col-span-2">
                        <span className="text-muted">{report.fundControlName}</span>{" "}
                        <span className="text-muted">
                            ({report.dateFromLabel} to {report.dateToLabel})
                        </span>
                    </p>
                    <p>
                        <span className="text-muted">Account Code: </span>
                        {report.accountCode}
                    </p>
                    <p>
                        <span className="text-muted">Account Head Name: </span>
                        {report.accountHeadName}
                    </p>
                </div>

                {/* Table */}
                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr className="border-y border-base bg-section text-left text-xs font-medium uppercase tracking-wide text-muted">
                            <th className="px-3 py-2">Sl No</th>
                            <th className="px-3 py-2">Date</th>
                            <th className="px-3 py-2">Voucher No</th>
                            <th className="px-3 py-2">Particulars</th>
                            <th className="px-3 py-2 text-right">Debit</th>
                            <th className="px-3 py-2 text-right">Credit</th>
                            <th className="px-3 py-2 text-right">Balance</th>
                        </tr>
                    </thead>
                    <tbody>
                        {report.entries.map((entry) => {
                            const isSummaryRow = entry.rowType !== "transaction";
                            return (
                                <tr key={entry.id} className={cn("border-b border-base", isSummaryRow && "bg-section font-medium")}>
                                    <td className="px-3 py-2 align-top text-base">{entry.slNo || ""}</td>
                                    <td className="px-3 py-2 align-top text-base">{entry.date}</td>
                                    <td className="px-3 py-2 align-top text-base">{entry.voucherNo}</td>
                                    <td className={cn("px-3 py-2 align-top text-base", isSummaryRow && "uppercase tracking-wide")}>
                                        {entry.particulars}
                                    </td>
                                    <td className="px-3 py-2 text-right align-top text-base">
                                        {entry.debit || entry.rowType === "closing" ? formatMoney(entry.debit) : "0.00"}
                                    </td>
                                    <td className="px-3 py-2 text-right align-top text-base">
                                        {entry.credit || entry.rowType === "closing" ? formatMoney(entry.credit) : "0.00"}
                                    </td>
                                    <td className="px-3 py-2 text-right align-top text-base">{formatMoney(entry.balance)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}