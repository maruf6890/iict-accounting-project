"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import PageWrapper from "@/components/base/PageWrapper";
import { LoadError } from "@/components/base/load-error";
import PageHeader from "@/components/base/PageHeader";
import { AppButton } from "@/components/base/AppButton";
import { authApi, userApi, type UpdateUserInput } from "@/lib/api";
import { usePermissions } from "@/lib/use-permissions";
import { DeleteUserDialog } from "./delete-user-dialog";
import { emptyFormValues, userToFormValues } from "./factories";
import { UserAccount, UserFormValues } from "./types";
import { UserFormModal } from "./user-form-modal";
import { UserTable } from "./user-table";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

/** Only the fields that actually changed, so unrelated rules (e.g. role checks) aren't triggered. */
function changedFields(user: UserAccount, values: UserFormValues): UpdateUserInput {
  const changes: UpdateUserInput = {};
  if (values.firstName.trim() !== user.firstName) changes.firstName = values.firstName.trim();
  if (values.lastName.trim() !== user.lastName) changes.lastName = values.lastName.trim();
  if (values.jobTitle.trim() !== user.jobTitle) changes.jobTitle = values.jobTitle.trim();
  if (values.email !== user.email) changes.email = values.email;
  if (values.phone.trim() !== user.phone) changes.phone = values.phone.trim();
  if (values.role !== user.role) changes.role = values.role;
  if (values.isActive !== user.isActive) changes.isActive = values.isActive;
  if (values.password) changes.password = values.password;
  return changes;
}

export function AccountsPage() {
  const { canManageUsers } = usePermissions();
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [deactivatingUser, setDeactivatingUser] = useState<UserAccount | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string>();

  const load = useCallback(async () => {
    try {
      setUsers(await userApi.list());
      setLoadError(null);
    } catch (err) {
      setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setCurrentUserId(authApi.currentUser()?.id);
    load();
  }, [load]);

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

  const formValues = useMemo(
    () => (editingUser ? userToFormValues(editingUser) : emptyFormValues()),
    [editingUser]
  );

  /** Uploads or removes the photo and signature after the account itself is saved. */
  async function saveImages(userId: string, values: UserFormValues) {
    const photo = values.profilePhoto?.[0]?.file;
    const signature = values.signature?.[0]?.file;
    if (photo) await userApi.uploadImage(userId, "photo", photo);
    else if (values.removePhoto) await userApi.removeImage(userId, "photo");
    if (signature) await userApi.uploadImage(userId, "signature", signature);
    else if (values.removeSignature) await userApi.removeImage(userId, "signature");
  }

  const handleSubmit = async (values: UserFormValues) => {
    setSubmitting(true);
    let savedUser: UserAccount | null = null;
    try {
      if (mode === "create") {
        savedUser = await userApi.create({
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          jobTitle: values.jobTitle.trim(),
          email: values.email,
          phone: values.phone.trim(),
          password: values.password,
          role: values.role,
          permissionCodes: values.role === "director" ? [] : values.permissions,
        });
      } else if (editingUser) {
        const changes = changedFields(editingUser, values);
        savedUser = Object.keys(changes).length ? await userApi.update(editingUser.id, changes) : editingUser;
        const isSelf = editingUser.id === currentUserId;
        if (!isSelf && values.role !== "director" && !sameSet(values.permissions, editingUser.permissions)) {
          await userApi.setPermissions(editingUser.id, values.permissions);
        }
      }
      if (savedUser) await saveImages(savedUser.id, values);
      toast.success(mode === "create" ? "User created" : "Changes saved");
      setModalOpen(false);
      // Editing yourself changes what the sidebar shows.
      if (savedUser?.id === currentUserId) await authApi.me().catch(() => undefined);
    } catch (err) {
      const message = errorMessage(err);
      // The account was saved but a follow-up step (permissions, photo, signature) failed.
      if (savedUser && mode === "create") {
        toast.error(`User created, but not everything was saved: ${message}`);
        setModalOpen(false);
      } else {
        toast.error(message);
      }
    } finally {
      setSubmitting(false);
      await load();
    }
  };

  const confirmDeactivate = async () => {
    if (!deactivatingUser) return;
    setSubmitting(true);
    try {
      await userApi.deactivate(deactivatingUser.id);
      toast.success(`${deactivatingUser.firstName} ${deactivatingUser.lastName} deactivated`);
      setDeactivatingUser(null);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageWrapper>
      <PageHeader
        title="User Accounts"
        description="Manage users, roles, and permissions across the budget system"
        actions={
          canManageUsers && (
            <AppButton type="button" onClick={openCreate}>
              <Plus size={16} /> Add user
            </AppButton>
          )
        }
      />

      {loadError ? (
        <LoadError error={loadError} onRetry={load} />
      ) : (
      <UserTable
        users={users}
        loading={loading}
        currentUserId={currentUserId}
        onEdit={openEdit}
        onDeactivate={setDeactivatingUser}
      />
      )}

      <UserFormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        mode={mode}
        initialValues={formValues}
        editingUser={editingUser}
        isSelf={!!editingUser && editingUser.id === currentUserId}
        submitting={submitting}
        onSubmit={handleSubmit}
      />

      <DeleteUserDialog
        user={deactivatingUser}
        open={!!deactivatingUser}
        onOpenChange={(open) => !open && setDeactivatingUser(null)}
        loading={submitting}
        onConfirm={confirmDeactivate}
      />
    </PageWrapper>
  );
}
