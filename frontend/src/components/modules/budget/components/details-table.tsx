"use client";

import { useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BUDGET_CATEGORIES,
  getBudgetCategoryLabels,
  type BudgetCategory,
  type DetailRow,
  type SubheadConfig,
} from "@/lib/types/budget";
import { getRowSchema } from "@/lib/schemas/budget";
import { sumRowsForCategory } from "@/lib/budget/calculations";
import { buildInitialRows, emptyRow } from "@/lib/budget/rows";
import { formatAmount } from "@/lib/budget/format";

interface DetailsTableProps {
  subhead: SubheadConfig;
  rows: DetailRow[];
  onChange: (rows: DetailRow[]) => void;
  financialYear?: string;
}

// Category group header tint — purely visual grouping, mirrors the source
// spreadsheet's four side-by-side column blocks.
const CATEGORY_HEADER_CLASS: Record<BudgetCategory, string> = {
  approved: "bg-muted text-muted-foreground",
  actual: "bg-blue-50 text-blue-900 dark:bg-blue-950 dark:text-blue-100",
  revised: "bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-100",
  proposed: "bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100",
};

export function DetailsTable({
  subhead,
  rows,
  onChange,
  financialYear,
}: DetailsTableProps) {
  const labels = getBudgetCategoryLabels(financialYear);
  const rowSchema = getRowSchema(subhead.calculationType);
  const formSchema = z.object({ rows: z.array(rowSchema) });

  const initialRows = buildInitialRows(subhead, rows);

  const { control, register, watch, reset } = useForm<{ rows: DetailRow[] }>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: { rows: initialRows },
    mode: "onBlur",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "rows",
  });

  // Track values to watch for parent onChange callbacks
  const watchedRows = watch("rows");

  // Keep internal form in sync if external rows change (e.g. workspace tabs switch)
  useEffect(() => {
    reset({ rows: buildInitialRows(subhead, rows) });
  }, [rows, subhead, reset]);

  // Handle committing changes back to the workspace parent
  function handleBlurCommit() {
    onChange(watchedRows);
  }

  const showSubsectionColumn = subhead.subsectionMode !== "none";
  const canAddRemove = subhead.subsectionMode === "freeform";

  const subheadTotal = (category: BudgetCategory) =>
    sumRowsForCategory(watchedRows, category);

  const universityShare = (category: BudgetCategory) => {
    if (!subhead.hasUniversityShare) return 0;
    const shareRate = subhead.universityShareRate ?? 0.2;
    return subheadTotal(category) * shareRate;
  };

  return (
    <div className="space-y-4">
      {subhead.notes && (
        <div className="text-xs text-muted-foreground bg-muted/50 rounded p-3 border">
          <strong>Notes:</strong> {subhead.notes}
        </div>
      )}

      {subhead.subsectionMode === "freeform" && (
        <p className="text-xs text-muted-foreground">
          This sub-head's subsections weren't given as a fixed list in the
          source data — rows are free-text until the real list is confirmed.
        </p>
      )}

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full border-collapse text-sm" onBlur={handleBlurCommit}>
          <thead>
            <tr>
              {showSubsectionColumn && (
                <th className="sticky left-0 z-2 min-w-[160px] border-b bg-background p-2 text-left align-bottom">
                  Subsection
                </th>
              )}
              {BUDGET_CATEGORIES.map((category) => (
                <th
                  key={category}
                  colSpan={columnCountFor(subhead)}
                  className={`border-b border-l p-2 text-left text-xs font-medium ${CATEGORY_HEADER_CLASS[category]}`}
                >
                  {labels[category]}
                </th>
              ))}
              {canAddRemove && <th className="border-b bg-background p-2" />}
            </tr>
            <tr>
              {showSubsectionColumn && (
                <th className="sticky left-0 z-2 border-b bg-background p-2" />
              )}
              {BUDGET_CATEGORIES.map((category) => (
                <SubColumnHeaders key={category} subhead={subhead} />
              ))}
              {canAddRemove && <th className="border-b bg-background p-2" />}
            </tr>
          </thead>
          <tbody>
            {fields.map((field, rowIndex) => (
              <tr key={field.id}>
                {showSubsectionColumn && (
                  <td className="sticky left-0 z-2 border-b bg-background p-2">
                    {subhead.subsectionMode === "predefined" ? (
                      <span className="text-sm">{field.subsectionLabel}</span>
                    ) : (
                      <Input
                        className="h-8 text-sm"
                        placeholder="Subsection"
                        {...register(`rows.${rowIndex}.subsectionLabel` as const)}
                      />
                    )}
                  </td>
                )}
                {BUDGET_CATEGORIES.map((category) => (
                  <CategoryCells
                    key={category}
                    subhead={subhead}
                    rowIndex={rowIndex}
                    category={category}
                    register={register}
                    row={watchedRows?.[rowIndex]}
                  />
                ))}
                {canAddRemove && (
                  <td className="border-b p-1 text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        remove(rowIndex);
                        onChange(watchedRows.filter((_, i) => i !== rowIndex));
                      }}
                    >
                      Remove
                    </Button>
                  </td>
                )}
              </tr>
            ))}
            {(fields.length > 1 || subhead.hasUniversityShare) && (
              <tr className="font-medium">
                {showSubsectionColumn && (
                  <td className="sticky left-0 z-2 bg-muted/50 p-2">
                    Sub-head total
                  </td>
                )}
                {BUDGET_CATEGORIES.map((category) => (
                  <td
                    key={category}
                    colSpan={columnCountFor(subhead)}
                    className="border-l bg-muted/50 p-2 text-right tabular-nums"
                  >
                    {formatAmount(subheadTotal(category))}
                    {subhead.hasUniversityShare && (
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        (share {formatAmount(universityShare(category) ?? 0)})
                      </span>
                    )}
                  </td>
                ))}
                {canAddRemove && <td className="bg-muted/50 p-2" />}
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {canAddRemove && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() => {
            const row = emptyRow(subhead.calculationType);
            append(row);
            onChange([...watchedRows, row]);
          }}
        >
          Add subsection row
        </Button>
      )}
    </div>
  );
}

function columnCountFor(subhead: SubheadConfig): number {
  switch (subhead.calculationType) {
    case "quantity_rate":
      return 4; // batch, quantity, rate, total
    case "labeled_rate":
      return 2; // rate, total
    case "lump_sum":
    default:
      return 2; // description, total
  }
}

function SubColumnHeaders({ subhead }: { subhead: SubheadConfig }) {
  if (subhead.calculationType === "quantity_rate") {
    return (
      <>
        <th className="border-b border-l p-2 text-left text-xs font-normal text-muted-foreground">
          Batch
        </th>
        <th className="border-b p-2 text-left text-xs font-normal text-muted-foreground">
          {subhead.quantityLabel ?? "Quantity"}
        </th>
        <th className="border-b p-2 text-left text-xs font-normal text-muted-foreground">
          {subhead.rateLabel ?? "Rate"}
        </th>
        <th className="border-b p-2 text-left text-xs font-normal text-muted-foreground">
          Total
        </th>
      </>
    );
  }

  if (subhead.calculationType === "labeled_rate") {
    return (
      <>
        <th className="border-b border-l p-2 text-left text-xs font-normal text-muted-foreground">
          {subhead.rateLabel ?? "Rate"}
        </th>
        <th className="border-b p-2 text-left text-xs font-normal text-muted-foreground">
          Total
        </th>
      </>
    );
  }

  return (
    <>
      <th className="border-b border-l p-2 text-left text-xs font-normal text-muted-foreground">
        Description
      </th>
      <th className="border-b p-2 text-left text-xs font-normal text-muted-foreground">
        Total amount
      </th>
    </>
  );
}

function CategoryCells({
  subhead,
  rowIndex,
  category,
  register,
  row,
}: {
  subhead: SubheadConfig;
  rowIndex: number;
  category: BudgetCategory;
  register: ReturnType<typeof useForm<{ rows: DetailRow[] }>>["register"];
  row?: DetailRow;
}) {
  const base = `rows.${rowIndex}.values.${category}` as const;

  if (subhead.calculationType === "quantity_rate") {
    const entry = row?.values[category] as
      | { batchLabel: string; quantity: number; rate: number }
      | undefined;
    const computedTotal = (entry?.quantity ?? 0) * (entry?.rate ?? 0);
    return (
      <>
        <td className="border-b border-l p-1">
          <Input className="h-8 w-24 text-sm" {...register(`${base}.batchLabel` as const)} />
        </td>
        <td className="border-b p-1">
          <Input
            type="number"
            className="h-8 w-20 text-sm"
            {...register(`${base}.quantity` as const, { valueAsNumber: true })}
          />
        </td>
        <td className="border-b p-1">
          <Input
            type="number"
            className="h-8 w-20 text-sm"
            {...register(`${base}.rate` as const, { valueAsNumber: true })}
          />
        </td>
        <td className="border-b p-1 text-right tabular-nums">
          {formatAmount(computedTotal)}
        </td>
      </>
    );
  }

  if (subhead.calculationType === "labeled_rate") {
    return (
      <>
        <td className="border-b border-l p-1">
          <Input
            type="number"
            className="h-8 w-20 text-sm"
            {...register(`${base}.rate` as const, { valueAsNumber: true })}
          />
        </td>
        <td className="border-b p-1">
          {/* No formula ties rate to total for this calculation type
              (see labeled_rate), so total is a direct, editable entry. */}
          <Input
            type="number"
            className="h-8 w-24 text-sm"
            {...register(`${base}.total` as const, { valueAsNumber: true })}
          />
        </td>
      </>
    );
  }

  // lump_sum: description is optional context, total is always a direct,
  // editable entry — this is the field the earlier version wrongly locked.
  return (
    <>
      <td className="border-b border-l p-1">
        <Input className="h-8 w-32 text-sm" {...register(`${base}.description` as const)} />
      </td>
      <td className="border-b p-1">
        <Input
          type="number"
          className="h-8 w-28 text-sm"
          {...register(`${base}.total` as const, { valueAsNumber: true })}
        />
      </td>
    </>
  );
}
