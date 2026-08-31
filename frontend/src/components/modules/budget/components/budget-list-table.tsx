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
import { Download, Eye, Pencil } from "lucide-react";

interface BudgetListTableProps {
  items: BudgetListItem[];
  onDownload: (item: BudgetListItem) => void;
}

export function BudgetListTable({ items, onDownload }: BudgetListTableProps) {
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[45%]">Title</TableHead>
            <TableHead>Financial year</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Updated</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const workspaceHref = `/budget/${item.id}`;
            const editHref = `/budget/${item.id}/edit`;

            return (
              <TableRow key={item.id}>
                <TableCell className="max-w-0">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Link
                        href={workspaceHref}
                        className="block truncate font-medium hover:underline"
                      >
                        {item.title}
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent
                      side="top"
                      align="start"
                      className="max-w-sm break-words"
                    >
                      {item.title}
                    </TooltipContent>
                  </Tooltip>
                </TableCell>

                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {item.financialYear}
                </TableCell>

                <TableCell>
                  <Badge
                    variant={item.status === "finalized" ? "default" : "outline"}
                  >
                    {item.status === "finalized" ? "Finalized" : "Draft"}
                  </Badge>
                </TableCell>

                <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                  {formatDate(item.updatedAt)}
                </TableCell>

                <TableCell className="text-right">
                 <div className="flex justify-end gap-1">
  <Tooltip>
    <TooltipTrigger asChild>
      <Button
        variant="secondary"
        size="icon"
        onClick={() => onDownload(item)}
        aria-label="Download"
      >
        <Download className="h-4 w-4" />
      </Button>
    </TooltipTrigger>
    <TooltipContent>Download</TooltipContent>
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

  <Tooltip>
    <TooltipTrigger asChild>
      <Button variant="secondary" size="icon" asChild>
        <Link href={editHref} aria-label="Edit">
          <Pencil className="h-4 w-4" />
        </Link>
      </Button>
    </TooltipTrigger>
    <TooltipContent>Edit</TooltipContent>
  </Tooltip>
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