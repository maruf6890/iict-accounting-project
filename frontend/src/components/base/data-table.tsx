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
              <th key={i} className={cn("px-2 sm:px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink whitespace-nowrap", col.className)}>
                {col.header}
              </th>
            ))}
            {showActions && <th className="sticky right-0 bg-section px-2 sm:w-24 sm:px-4 py-2.5" />}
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
              <tr key={getRowId(row)} className="border-b border-base bg-surface last:border-0 hover:bg-section">
                {columns.map((col, i) => (
                  <td key={i} className={cn("px-2 py-2.5 text-left text-ink sm:whitespace-nowrap sm:px-4", col.className)}>
                    {col.accessor(row)}
                  </td>
                ))}
                {showActions && (
                  <td className="sticky right-0 bg-inherit px-2 py-2.5 sm:px-4">
                    <div className="flex flex-col items-end justify-end gap-1 sm:flex-row sm:items-center">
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