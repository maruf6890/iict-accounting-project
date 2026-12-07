"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onConfirm}
            disabled={loading}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            {loading && <Loader2 className="animate-spin" />}
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
