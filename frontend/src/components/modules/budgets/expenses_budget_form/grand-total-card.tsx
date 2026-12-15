import { PeriodTotals } from "./calculations";
import { PERIODS } from "./periods";
import { BN_PERIOD_LABEL, formatBn } from "../bn";

interface GrandTotalCardProps {
  totals: PeriodTotals;
  title?: string;
}

export function GrandTotalCard({ totals, title = "মোট ব্যয়" }: GrandTotalCardProps) {
  return (
    <div className="rounded-xl border-base bg-section p-3">
      <div className="mb-2 text-sm font-bold text-color-base">{title}</div>
      <div className="flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <div
            key={p.key}
            className="min-w-[190px] flex-1 rounded-md border border-base bg-subsection p-2 text-color-base"
          >
            <div className="text-[11px] opacity-70">{BN_PERIOD_LABEL[p.key]}</div>
            <div className="text-lg font-bold">{formatBn(totals[p.key])}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
