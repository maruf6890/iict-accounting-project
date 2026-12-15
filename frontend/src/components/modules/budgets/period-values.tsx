import { PERIODS } from "./periods";
import { BN_PERIOD_LABEL } from "./bn";

/**
 * One figure per budget period. In a wide container they're columns beside the
 * name; in a narrow one they drop to their own row and carry their own labels.
 * Needs an ancestor marked `@container`.
 */
export function PeriodValues({ values, className = "" }: { values: string[]; className?: string }) {
  return (
    <span className={`grid w-full grid-cols-2 gap-x-3 gap-y-1 pl-6 @xs:grid-cols-4 @2xl:flex @2xl:w-auto @2xl:shrink-0 @2xl:pl-0 ${className}`}>
      {PERIODS.map((p, i) => (
        <span key={p.key} className="text-right text-xs font-medium tabular-nums text-color-base @2xl:w-20">
          <span className="block text-[10px] font-normal uppercase text-color-muted @2xl:hidden">{BN_PERIOD_LABEL[p.key]}</span>
          {values[i]}
        </span>
      ))}
    </span>
  );
}
