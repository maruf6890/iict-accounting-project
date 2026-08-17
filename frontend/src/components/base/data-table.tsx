"use client";
import * as React from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface DataTableColumn<T> {
  header: string;
  accessor: (row: T) => React.ReactNode;
  className?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowId: (row: T) => string | number;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  emptyMessage?: string;
  loading?: boolean;
}

/** Reusable list/table shell shared by every module page — consistent header,
 * row actions, empty and loading states. */
export function DataTable<T>({ columns, rows, getRowId, onEdit, onDelete, emptyMessage = "No records yet.", loading }: DataTableProps<T>) {
  const showActions = !!(onEdit || onDelete);
  return (
    <div className="overflow-x-auto rounded-lg border border-base bg-surface">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-base bg-section text-left">
            {columns.map((col, i) => (
              <th key={i} className={cn("px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink whitespace-nowrap", col.className)}>
                {col.header}
              </th>
            ))}
            {showActions && <th className="px-4 py-2.5 w-24" />}
          </tr>
        </thead>
        <tbody>
          {loading && (
            <tr>
              <td colSpan={columns.length + (showActions ? 1 : 0)} className="px-4 py-8 text-center text-muted-foreground font-medium">
                Loading…
              </td>
            </tr>
          )}
          {!loading && rows.length === 0 && (
            <tr>
              <td colSpan={columns.length + (showActions ? 1 : 0)} className="px-4 py-8 text-center text-muted-foreground font-medium">
                {emptyMessage}
              </td>
            </tr>
          )}
          {!loading &&
            rows.map((row) => (
              <tr key={getRowId(row)} className="border-b border-base last:border-0 hover:bg-section/60">
                {columns.map((col, i) => (
                  <td key={i} className={cn("px-4 py-2.5 text-left text-ink whitespace-nowrap", col.className)}>
                    {col.accessor(row)}
                  </td>
                ))}
                {showActions && (
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1 justify-end">
                      {onEdit && (
                        <Button size="icon" variant="ghost" onClick={() => onEdit(row)} aria-label="Edit">
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {onDelete && (
                        <Button size="icon" variant="ghost" onClick={() => onDelete(row)} aria-label="Delete">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}