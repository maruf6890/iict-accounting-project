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
import { Download, Eye, Loader2, Trash2 } from "lucide-react";
import { BUDGET_STATUS_CLASS, BUDGET_STATUS_LABEL, isEditable } from "../status";

interface BudgetListTableProps {
  items: BudgetListItem[];
  onDownload: (item: BudgetListItem) => void;
  /** Omit when the user may not delete budgets. */
  onDelete?: (item: BudgetListItem) => void;
  /** Id of the budget whose PDF is being generated. */
  downloadingId?: string | null;
}

function StatusBadge({ status }: { status: BudgetListItem["status"] }) {
  return (
    <Badge variant="outline" className={`border-transparent ${BUDGET_STATUS_CLASS[status]}`}>
      {BUDGET_STATUS_LABEL[status]}
    </Badge>
  );
}

export function BudgetListTable({ items, onDownload, onDelete, downloadingId }: BudgetListTableProps) {
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[45%]">Title</TableHead>
            <TableHead className="hidden sm:table-cell">Financial year</TableHead>
            <TableHead className="hidden sm:table-cell">Status</TableHead>
            <TableHead className="hidden xl:table-cell">Updated</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const workspaceHref = `/budget/${item.id}`;

            return (
              <TableRow key={item.id}>
                <TableCell className="whitespace-normal">
                  <Link href={workspaceHref} className="break-words font-medium hover:underline">
                    {item.title}
                  </Link>
                  {/* Phones show these under the title instead of in their own columns. */}
                  <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground sm:hidden">
                    {item.financialYear}
                    <StatusBadge status={item.status} />
                  </div>
                </TableCell>

                <TableCell className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">
                  {item.financialYear}
                </TableCell>

                <TableCell className="hidden sm:table-cell">
                  <StatusBadge status={item.status} />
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