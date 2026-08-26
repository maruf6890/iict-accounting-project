import { IncomePeriodDetail } from "./types";
import { DetailRow } from "./detail-row";
import { formatNumber } from "./format";

interface IncomeDetailCellProps {
  detail: IncomePeriodDetail;
  universityPayablePct: number;
}

export function IncomeDetailCell({ detail, universityPayablePct }: IncomeDetailCellProps) {
  const payable =
    universityPayablePct > 0 ? (detail.amount * universityPayablePct) / 100 : 0;

  return (
    <div className="min-w-[170px] flex-1 rounded-md border border-base bg-subsection p-2">
      <div className="mb-1.5 truncate text-xs text-color-muted" title={detail.batch}>
        {detail.batch}
      </div>
      <dl className="space-y-1">
        <DetailRow label="Count" value={formatNumber(detail.count)} />
        <DetailRow label="Rate/head" value={formatNumber(detail.rate)} />
        <DetailRow label="Amount" value={formatNumber(detail.amount)} strong />
        {universityPayablePct > 0 && (
          <DetailRow label={`Univ. ${universityPayablePct}%`} value={formatNumber(payable)} />
        )}
      </dl>
    </div>
  );
}
