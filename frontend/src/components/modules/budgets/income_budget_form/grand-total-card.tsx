import { fmt, PeriodTotals } from "./calculations";
import { PERIODS } from "./periods";
import { BN_PERIOD_LABEL, formatBn } from "../bn";

interface GrandTotalCardProps {
  totals: PeriodTotals;
  title?: string;
  /** Bengali column names and digits, for the budget view. */
  bangla?: boolean;
}

export function GrandTotalCard({ totals, title = "Grand Total Income", bangla = false }: GrandTotalCardProps) {
  return (
    <div className="rounded-xl border-base  bg-section p-3">
      <div className={`mb-2 text-sm font-bold text-color-base ${bangla ? "" : "uppercase tracking-wide"}`}>
        {title}
      </div>
      <div className="flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <div
            key={p.key}
            className="min-w-[190px] flex-1 rounded-md bg-subsection p-2 text-color-base border  border-base"
          >
            <div className={`opacity-70 ${bangla ? "text-[11px]" : "text-[10px] uppercase tracking-wide"}`}>
              {bangla ? BN_PERIOD_LABEL[p.key] : p.label}
            </div>
            <div className="text-lg font-bold">{(bangla ? formatBn : fmt)(totals[p.key].amount)}</div>
            {/* <div className="text-[11px] opacity-70">
              payable to univ.: {fmt(totals[p.key].payable)}
            </div> */}
          </div>
        ))}
      </div>
    </div>
  );
}
