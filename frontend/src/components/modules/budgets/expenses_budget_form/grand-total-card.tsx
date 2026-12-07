import { fmt, PeriodTotals } from "./calculations";
import { PERIODS } from "./periods";

interface GrandTotalCardProps {
  totals: PeriodTotals;
  title?: string;
}

export function GrandTotalCard({ totals, title = "Total Expenditure" }: GrandTotalCardProps) {
  return (
    <div className="rounded-xl border-base bg-section p-3">
      <div className="mb-2 text-sm font-bold uppercase tracking-wide text-color-base">
        {title}
      </div>
      <div className="flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <div
            key={p.key}
            className="min-w-[190px] flex-1 rounded-md border border-base bg-subsection p-2 text-color-base"
          >
            <div className="text-[10px] uppercase tracking-wide opacity-70">{p.label}</div>
            <div className="text-lg font-bold">{fmt(totals[p.key])}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
