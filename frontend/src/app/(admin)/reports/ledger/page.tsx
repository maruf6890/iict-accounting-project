import type { Metadata } from "next";

// import { LedgerReportView } from "@/components/modules/reports/ledger-report";
import { LedgerReportView } from "@/components/modules/reports/ledge-report";

export const metadata: Metadata = {
    title: "Ledger | Reports",
};

export default function LedgerReportPage() {
    return (
        <div className="space-y-6 p-6">
            <div>
                <h1 className="text-2xl font-semibold text-base">Ledger</h1>
                <p className="text-sm text-muted">
                    Generate a Fund Control and Account Head wise ledger statement for a selected
                    date range.
                </p>
            </div>

            <LedgerReportView />
        </div>
    );
}