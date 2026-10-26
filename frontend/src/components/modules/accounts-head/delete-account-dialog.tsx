"use client";

import { DeleteDialog } from "@/components/base/delete-dialog";
import { AccountHead } from "./types";

interface DeleteAccountDialogProps {
  node: AccountHead | null;
  hasChildren: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void | Promise<void>;
  loading?: boolean;
}

export function DeleteAccountDialog({
  node,
  hasChildren,
  open,
  onOpenChange,
  onConfirm,
  loading,
}: DeleteAccountDialogProps) {
  if (node && hasChildren) {
    // Blocked state — deleting a group with children would orphan them, so
    // this reuses DeleteDialog's title/description override to show an
    // informational message instead of a destructive confirm.
    return (
      <DeleteDialog
        open={open}
        onOpenChange={onOpenChange}
        title="Can't delete this group"
        description={`"${node.nameEn}" still has rows under it. Move or delete those first, or mark the group inactive.`}
        confirmLabel="OK"
        cancelLabel="Close"
        onConfirm={() => onOpenChange(false)}
      />
    );
  }

  return (
    <DeleteDialog
      open={open}
      onOpenChange={onOpenChange}
      itemName={node?.nameEn}
      description={
        node
          ? `Delete "${node.nameEn}" permanently? If other systems or budgets already use it, mark it inactive instead.`
          : undefined
      }
      loading={loading}
      onConfirm={onConfirm}
    />
  );
}
