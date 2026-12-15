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
import {
  Archive,
  CheckCircle2,
  Copy,
  Download,
  Edit,
  Eye,
  Info,
  Loader2,
  RotateCcw,
  Send,
  Trash2,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { BUDGET_STATUS_CLASS, BUDGET_STATUS_LABEL } from "../status";
import { allowedActions, type Confirmable } from "../../budgets/budget-actions";

/** Workflow actions run from a row; the list view confirms them first. */
export type BudgetRowAction = Confirmable | "reject";

interface BudgetListTableProps {
  items: BudgetListItem[];
  onDownload: (item: BudgetListItem) => void;
  /** Omit when the user may not create budgets. */
  onDuplicate?: (item: BudgetListItem) => void;
  /** Id of the budget being copied. */
  duplicatingId?: string | null;
  /** Runs a workflow action; only offered when the user's role allows it for the budget's status. */
  onAction: (item: BudgetListItem, action: BudgetRowAction) => void;
  canEdit: boolean;
  canApprove: boolean;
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

function IconAction({
  label,
  icon: Icon,
  onClick,
  destructive,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  destructive?: boolean;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="secondary" size="icon" onClick={onClick} aria-label={label}>
          <Icon className={`h-4 w-4 ${destructive ? "text-destructive" : ""}`} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function BudgetListTable({
  items,
  onDownload,
  onDuplicate,
  duplicatingId,
  onAction,
  canEdit,
  canApprove,
  downloadingId,
}: BudgetListTableProps) {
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
            const allowed = allowedActions(item.status, { canEdit, canApprove });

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
                  <div className="flex flex-wrap items-center justify-end gap-1">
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

                    {allowed.edit && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="secondary" size="icon" asChild>
                            <Link href={`${workspaceHref}/edit?tab=details`} aria-label="Edit budget">
                              <Edit className="h-4 w-4" />
                            </Link>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Edit budget</TooltipContent>
                      </Tooltip>
                    )}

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

                    {allowed.submit && <IconAction label="Submit for approval" icon={Send} onClick={() => onAction(item, "submit")} />}
                    {allowed.approve && <IconAction label="Approve budget" icon={CheckCircle2} onClick={() => onAction(item, "approve")} />}
                    {allowed.reject && <IconAction label="Reject budget" icon={XCircle} onClick={() => onAction(item, "reject")} />}
                    {allowed.revise && <IconAction label="Back to draft" icon={RotateCcw} onClick={() => onAction(item, "revise")} />}
                    {allowed.archive && <IconAction label="Archive budget" icon={Archive} onClick={() => onAction(item, "archive")} />}
                    {allowed.delete && (
                      <IconAction label="Delete budget" icon={Trash2} destructive onClick={() => onAction(item, "delete")} />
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