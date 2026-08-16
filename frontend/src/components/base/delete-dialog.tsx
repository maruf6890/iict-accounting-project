"use client";

import * as React from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Modal } from "./modal";

interface DeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Used to build the default title/description when title/description aren't passed. */
  itemName?: string;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
  width?: string;
}

export function DeleteDialog({
  open,
  onOpenChange,
  itemName,
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  loading = false,
  onConfirm,
  width = "420px",
}: DeleteDialogProps) {
  const resolvedTitle = title ?? `Delete ${itemName ?? "this item"}?`;
  const resolvedDescription =
    description ??
    `This action can't be undone${itemName ? ` — "${itemName}" will be permanently removed` : ""}.`;

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!loading) onOpenChange(next);
      }}
      title={resolvedTitle}
      description={resolvedDescription}
      showCloseButton={!loading}
      width={width}
      footer={
        <>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={loading}
            className="rounded-md border border-base bg-surface px-3 py-2 text-sm font-medium text-ink hover:border-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex items-center gap-2 rounded-md bg-destructive px-3 py-2 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-center gap-2 rounded-md bg-section px-3 py-2 text-xs text-muted">
        <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" />
        Deleted records cannot be recovered.
      </div>
    </Modal>
  );
}
