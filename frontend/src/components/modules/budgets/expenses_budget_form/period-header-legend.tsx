import { PERIODS } from "./periods";

export function PeriodHeaderLegend() {
  return (
    <div className="mb-2 flex flex-wrap gap-2 pl-3">
      {PERIODS.map((p) => (
        <div
          key={p.key}
          className="min-w-[190px] flex-1 rounded-md bg-inverted px-2 py-1 text-center text-inverted"
        >
          <div className="text-xs font-semibold">{p.label}</div>
          <div className="text-[10px] opacity-70">{p.sub}</div>
        </div>
      ))}
    </div>
  );
}
