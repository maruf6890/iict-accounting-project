import { ExpensePeriodDetail } from "./types";
import { DetailRow } from "./detail-row";
import { formatNumber } from "./format";
import { toBnDigits } from "./bn";

interface ExpenseDetailCellProps {
  detail: ExpensePeriodDetail;
}

export function ExpenseDetailCell({ detail }: ExpenseDetailCellProps) {
  const qtyLabel =
    detail.qty !== null ? `${formatNumber(detail.qty)} ${detail.unit}`.trim() : "—";

  return (
    <div className="min-w-[170px] flex-1 rounded-md border border-base bg-subsection p-2">
      <div className="mb-1.5 truncate text-xs text-color-muted" title={detail.batch}>
        {toBnDigits(detail.batch)}
      </div>
      <dl className="space-y-1">
        <DetailRow label="সংখ্যা / পরিমাণ" value={qtyLabel} />
        <DetailRow label="হার" value={formatNumber(detail.rate)} />
        <DetailRow label="টাকার পরিমাণ" value={formatNumber(detail.amount)} strong />
      </dl>
    </div>
  );
}
