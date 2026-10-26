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

/** Users are never hard-deleted: deactivating keeps their history and signs them out. */
export function DeleteUserDialog({ user, open, onOpenChange, onConfirm, loading }: DeleteUserDialogProps) {
  return (
    <DeleteDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Deactivate user"
      description={
        user
          ? `${user.firstName} ${user.lastName} will be signed out and won't be able to sign in. You can reactivate them later from Edit.`
          : undefined
      }
      confirmLabel="Deactivate"
      loading={loading}
      onConfirm={onConfirm}
    />
  );
}
