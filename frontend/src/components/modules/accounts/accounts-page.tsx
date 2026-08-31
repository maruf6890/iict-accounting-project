"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeleteUserDialog } from "./delete-user-dialog";
import { emptyFormValues, formValuesToUser, userToFormValues } from "./factories";
import { initialUsers } from "./initial-data";
import { UserAccount, UserFormValues } from "./types";
import { UserFormModal } from "./user-form-modal";
import { UserTable } from "./user-table";
import PageWrapper from "@/components/base/PageWrapper";
import PageHeader from "@/components/base/PageHeader";
import { AppButton } from "@/components/base/AppButton";

export interface AccountsPageProps {
  /** Defaults to a small seed dataset — pass real data once wired to the API. */
  initialUsers?: UserAccount[];
  /** Fires on every change with the full user list, for API sync. */
  onChange?: (users: UserAccount[]) => void;
}

export function AccountsPage({
  initialUsers: seedUsers = initialUsers,
  onChange,
}: AccountsPageProps) {
  const [users, setUsers] = useState<UserAccount[]>(seedUsers);
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [deletingUser, setDeletingUser] = useState<UserAccount | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const update = (next: UserAccount[]) => {
    setUsers(next);
    onChange?.(next);
  };

  const openCreate = () => {
    setMode("create");
    setEditingUser(null);
    setModalOpen(true);
  };

  const openEdit = (user: UserAccount) => {
    setMode("edit");
    setEditingUser(user);
    setModalOpen(true);
  };

  const handleSubmit = (values: UserFormValues) => {
    if (mode === "create") {
      update([...users, formValuesToUser(values)]);
    } else if (editingUser) {
      update(
        users.map((u) => (u.id === editingUser.id ? formValuesToUser(values, editingUser) : u))
      );
    }
  };

  const requestDelete = (user: UserAccount) => {
    setDeletingUser(user);
    setDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (deletingUser) update(users.filter((u) => u.id !== deletingUser.id));
    setDeleteOpen(false);
    setDeletingUser(null);
  };

  return (
   <PageWrapper>
     
      <PageHeader
        title="User Accounts"
        description="Manage users, roles, and permissions across the budget system"
        actions={
          <AppButton type="button" onClick={openCreate}>
            <Plus size={16} /> Add user
          </AppButton>
        }

      />
      
      <UserTable users={users} onEdit={openEdit} onDelete={requestDelete} />

      <UserFormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        mode={mode}
        initialValues={editingUser ? userToFormValues(editingUser) : emptyFormValues()}
        onSubmit={handleSubmit}
      />

      <DeleteUserDialog
        user={deletingUser}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={confirmDelete}
      />
    </PageWrapper>
  );
}
