"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatDate } from "@/lib/budget/format";
import type { BudgetListItem } from "@/lib/types/budget";
import { Copy, Download, Eye, Info, Loader2, Trash2 } from "lucide-react";
import { BUDGET_STATUS_CLASS, BUDGET_STATUS_LABEL, isEditable } from "../status";

interface BudgetListTableProps {
  items: BudgetListItem[];
  onDownload: (item: BudgetListItem) => void;
  /** Omit when the user may not create budgets. */
  onDuplicate?: (item: BudgetListItem) => void;
  /** Id of the budget being copied. */
  duplicatingId?: string | null;
  /** Omit when the user may not delete budgets. */
  onDelete?: (item: BudgetListItem) => void;
  /** Id of the budget whose PDF is being generated. */
  downloadingId?: string | null;
}

/** A rejected budget (or one sent back to draft) says why, on hover. */
function StatusBadge({ item }: { item: BudgetListItem }) {
  const { status, details } = item;
  const rejectedAt = typeof details?.rejectedAt === "string" ? details.rejectedAt : null;
  const reason = typeof details?.rejectionReason === "string" ? details.rejectionReason.trim() : "";
  const rejected = status === "REJECTED" || (status === "DRAFT" && !!rejectedAt);
  return (
    <span className="inline-flex items-center gap-1">
      <Badge variant="outline" className={`border-transparent ${BUDGET_STATUS_CLASS[status]}`}>
        {BUDGET_STATUS_LABEL[status]}
      </Badge>
      {rejected && (
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button" aria-label="Why it was rejected" className="text-destructive">
              <Info className="h-4 w-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent className="max-w-xs whitespace-pre-line">
            {status === "DRAFT" ? "Rejected earlier: " : "Rejected: "}
            {reason || "no reason was given."}
          </TooltipContent>
        </Tooltip>
      )}
    </span>
  );
}

export function BudgetListTable({ items, onDownload, onDuplicate, duplicatingId, onDelete, downloadingId }: BudgetListTableProps) {
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow className="bg-section text-[11px] uppercase tracking-wide text-color-muted [&_th]:h-9 [&_th]:px-3 [&_th]:font-medium [&_th]:text-color-muted">
            <TableHead className="w-[35%]">Title</TableHead>
            <TableHead className="hidden sm:table-cell">Financial year</TableHead>
            <TableHead className="hidden sm:table-cell">Status</TableHead>
            <TableHead className="hidden md:table-cell">Created by</TableHead>
            <TableHead className="hidden xl:table-cell">Updated</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const workspaceHref = `/budget/${item.id}`;

            return (
              <TableRow key={item.id} className="[&_td]:px-3 [&_td]:py-2">
                <TableCell className="whitespace-normal">
                  <Link href={workspaceHref} className="break-words font-medium hover:underline">
                    {item.title}
                  </Link>
                  {/* Phones show these under the title instead of in their own columns. */}
                  <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground sm:hidden">
                    {item.financialYear}
                    <StatusBadge item={item} />
                  </div>
                </TableCell>

                <TableCell className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">
                  {item.financialYear}
                </TableCell>

                <TableCell className="hidden sm:table-cell">
                  <StatusBadge item={item} />
                </TableCell>

                <TableCell className="hidden md:table-cell">
                  {item.createdByName ? (
                    <div>
                      <div className="text-ink">{item.createdByName}</div>
                      {item.createdByTitle && <div className="text-xs text-muted-foreground">{item.createdByTitle}</div>}
                    </div>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>

                <TableCell className="hidden whitespace-nowrap text-sm text-muted-foreground xl:table-cell">
                  {formatDate(item.updatedAt)}
                </TableCell>

                <TableCell className="text-right">
                 <div className="flex flex-col items-end justify-end gap-1 sm:flex-row">
  <Tooltip>
    <TooltipTrigger asChild>
      <Button
        variant="secondary"
        size="icon"
        onClick={() => onDownload(item)}
        disabled={downloadingId === item.id}
        aria-label="Download PDF"
      >
        {downloadingId === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
      </Button>
    </TooltipTrigger>
    <TooltipContent>Download PDF</TooltipContent>
  </Tooltip>

  <Tooltip>
    <TooltipTrigger asChild>
      <Button variant="secondary" size="icon" asChild>
        <Link href={workspaceHref} aria-label="View">
          <Eye className="h-4 w-4" />
        </Link>
      </Button>
    </TooltipTrigger>
    <TooltipContent>View</TooltipContent>
  </Tooltip>

  {onDuplicate && (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="secondary"
          size="icon"
          onClick={() => onDuplicate(item)}
          disabled={duplicatingId === item.id}
          aria-label="Duplicate"
        >
          {duplicatingId === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Copy className="h-4 w-4" />}
        </Button>
      </TooltipTrigger>
      <TooltipContent>Duplicate as a new draft</TooltipContent>
    </Tooltip>
  )}

  {onDelete && isEditable(item.status) && (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="secondary" size="icon" onClick={() => onDelete(item)} aria-label="Delete">
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Delete draft</TooltipContent>
    </Tooltip>
  )}


</div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

export default BudgetListTable;