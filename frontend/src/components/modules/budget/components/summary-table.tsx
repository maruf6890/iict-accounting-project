// "use client";

// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import {
//   BUDGET_CATEGORIES,
//   BUDGET_CATEGORY_LABELS,
//   type DetailRow,
//   type HeadConfig,
// } from "@/lib/types/budget";
// import { computeGrandTotal, computeHeadTotals } from "@/lib/budget/calculations";
// import { formatAmount } from "@/lib/budget/format";

// interface SummaryTableProps {
//   heads: HeadConfig[];
//   detailsBySubhead: Record<string, DetailRow[]>;
// }

// export function SummaryTable({ heads, detailsBySubhead }: SummaryTableProps) {
//   const grandTotal = computeGrandTotal(heads, detailsBySubhead);

//   return (
//     <div className="overflow-x-auto rounded-md border">
//       <Table>
//         <TableHeader>
//           <TableRow>
//             <TableHead className="min-w-[220px]">Head</TableHead>
//             {BUDGET_CATEGORIES.map((category) => (
//               <TableHead key={category} className="text-right">
//                 {BUDGET_CATEGORY_LABELS[category]}
//               </TableHead>
//             ))}
//           </TableRow>
//         </TableHeader>
//         <TableBody>
//           {heads.map((head) => {
//             const headTotals = computeHeadTotals(head, detailsBySubhead);
//             return (
//               <TableRow key={head.code}>
//                 <TableCell>
//                   <span className="text-muted-foreground">{head.code}</span>{" "}
//                   {head.name}
//                 </TableCell>
//                 {BUDGET_CATEGORIES.map((category) => (
//                   <TableCell key={category} className="text-right tabular-nums">
//                     {formatAmount(headTotals.totals[category])}
//                   </TableCell>
//                 ))}
//               </TableRow>
//             );
//           })}
//           <TableRow className="font-medium">
//             <TableCell>Grand total</TableCell>
//             {BUDGET_CATEGORIES.map((category) => (
//               <TableCell key={category} className="text-right tabular-nums">
//                 {formatAmount(grandTotal[category])}
//               </TableCell>
//             ))}
//           </TableRow>
//         </TableBody>
//       </Table>
//     </div>
//   );
// }
"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BUDGET_CATEGORIES,
  getBudgetCategoryLabels,
  type DetailRow,
  type HeadConfig,
} from "@/lib/types/budget";
import { computeGrandTotal, computeSubheadTotals } from "@/lib/budget/calculations";
import { formatAmount } from "@/lib/budget/format";
import { Fragment } from "react";

interface SummaryTableProps {
  heads: HeadConfig[];
  detailsBySubhead: Record<string, DetailRow[]>;
  financialYear?: string;
}

export function SummaryTable({ heads, detailsBySubhead, financialYear }: SummaryTableProps) {
  const labels = getBudgetCategoryLabels(financialYear);
  // If you need grand totals across all subheads
  const grandTotal = computeGrandTotal(heads, detailsBySubhead);

  // Sum of university shares across all heads/subheads
  const grandUniversityShare = BUDGET_CATEGORIES.reduce((acc, category) => {
    let totalShare = 0;
    heads.forEach((head) => {
      head.subheads?.forEach((subhead) => {
        const subheadRows = detailsBySubhead[subhead.code] || [];
        const subheadTotals = computeSubheadTotals(subhead, subheadRows);
        totalShare += subheadTotals.universityShare?.[category] || 0;
      });
    });
    acc[category] = totalShare;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-[100px]" rowSpan={2}>Code</TableHead>
            <TableHead className="min-w-[250px]" rowSpan={2}>Income Head / Subhead</TableHead>
            {BUDGET_CATEGORIES.map((category) => (
              <TableHead key={category} colSpan={2} className="text-center border-x">
                {labels[category]}
              </TableHead>
            ))}
          </TableRow>
          <TableRow>
            {BUDGET_CATEGORIES.map((category) => (
              <Fragment key={category}>
                <TableHead className="text-right">টাকা</TableHead>
                <TableHead className="text-right border-r">বিশ্ববিদ্যালয়কে পরিশোধ যোগ্য ২০ %</TableHead>
              </Fragment>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {heads.map((head) => {
            return (
              <Fragment key={head.code}>
                {/* Optional: Major Head Group Title Row */}
                <TableRow className="bg-muted/50 font-semibold">
                  <TableCell>{head.code}</TableCell>
                  <TableCell colSpan={1 + BUDGET_CATEGORIES.length * 2}>{head.name}</TableCell>
                </TableRow>

                {/* Subhead Rows */}
                {head.subheads?.map((subhead) => {
                  const subheadRows = detailsBySubhead[subhead.code] || [];
                  const subheadTotals = computeSubheadTotals(subhead, subheadRows);

                  return (
                    <TableRow key={subhead.code}>
                      <TableCell className="pl-6 text-muted-foreground">{subhead.code}</TableCell>
                      <TableCell className="pl-6">{subhead.name}</TableCell>
                      {BUDGET_CATEGORIES.map((category) => {
                        const totalAmount = subheadTotals.totals[category] || 0;
                        const universityShare = subheadTotals.universityShare?.[category] || 0;

                        return (
                          <Fragment key={category}>
                            <TableCell className="text-right tabular-nums">
                              {formatAmount(totalAmount)}
                            </TableCell>
                            <TableCell className="text-right tabular-nums border-r">
                              {formatAmount(universityShare)}
                            </TableCell>
                          </Fragment>
                        );
                      })}
                    </TableRow>
                  );
                })}
              </Fragment>
            );
          })}

          {/* Grand Total Row */}
          <TableRow className="font-bold bg-muted">
            <TableCell colSpan={2}>উপ-মোট / Grand Total</TableCell>
            {BUDGET_CATEGORIES.map((category) => {
              const totalAmt = grandTotal[category] || 0;
              const totalShare = grandUniversityShare[category] || 0;
              return (
                <Fragment key={`gt-${category}`}>
                  <TableCell className="text-right tabular-nums">
                    {formatAmount(totalAmt)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums border-r">
                    {formatAmount(totalShare)}
                  </TableCell>
                </Fragment>
              );
            })}
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
