"use client";

import { DeleteDialog } from "@/components/base/delete-dialog";
import { UserAccount } from "./types";

interface DeleteUserDialogProps {
  user: UserAccount | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void | Promise<void>;
  loading?: boolean;
}

export function DeleteUserDialog({
  user,
  open,
  onOpenChange,
  onConfirm,
  loading,
}: DeleteUserDialogProps) {
  return (
    <DeleteDialog
      open={open}
      onOpenChange={onOpenChange}
      itemName={user ? `${user.firstName} ${user.lastName}` : undefined}
      loading={loading}
      onConfirm={onConfirm}
    />
  );
}
