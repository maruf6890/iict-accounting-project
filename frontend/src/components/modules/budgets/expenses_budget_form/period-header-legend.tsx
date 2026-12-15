import { PERIODS } from "./periods";
import { usePeriodSubs } from "../period-years";
import { BN_PERIOD_LABEL, toBnDigits } from "../bn";

export function PeriodHeaderLegend() {
  const subs = usePeriodSubs();
  return (
    <div className="mb-2 flex flex-wrap gap-2 pl-3">
      {PERIODS.map((p) => (
        <div
          key={p.key}
          className="min-w-[190px] flex-1 rounded-md bg-inverted px-2 py-1 text-center text-inverted"
        >
          <div className="text-xs font-semibold">{BN_PERIOD_LABEL[p.key]}</div>
          <div className="text-[10px] opacity-70">{toBnDigits(subs?.[p.key] ?? p.sub)}</div>
        </div>
      ))}
    </div>
  );
}
