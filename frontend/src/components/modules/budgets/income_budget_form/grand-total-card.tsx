import { fmt, PeriodTotals } from "./calculations";
import { PERIODS } from "./periods";

interface GrandTotalCardProps {
  totals: PeriodTotals;
  title?: string;
}

export function GrandTotalCard({ totals, title = "Grand Total Income" }: GrandTotalCardProps) {
  return (
    <div className="rounded-xl border-base  bg-section p-3">
      <div className="mb-2 text-sm font-bold uppercase tracking-wide text-color-base">
        {title}
      </div>
      <div className="flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <div
            key={p.key}
            className="min-w-[190px] flex-1 rounded-md bg-subsection p-2 text-color-base border  border-base"
          >
            <div className="text-[10px] uppercase tracking-wide opacity-70">{p.label}</div>
            <div className="text-lg font-bold">{fmt(totals[p.key].amount)}</div>
            {/* <div className="text-[11px] opacity-70">
              payable to univ.: {fmt(totals[p.key].payable)}
            </div> */}
          </div>
        ))}
      </div>
    </div>
  );
}
