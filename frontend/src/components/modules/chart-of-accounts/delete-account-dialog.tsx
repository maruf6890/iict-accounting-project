"use client";

import { DeleteDialog } from "@/components/base/delete-dialog";
import { AccountNode } from "./types";

interface DeleteAccountDialogProps {
  node: AccountNode | null;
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
        title="Can't delete this account"
        description={`"${node.nameEn}" still has child accounts under it. Move or delete those first.`}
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
      loading={loading}
      onConfirm={onConfirm}
    />
  );
}
