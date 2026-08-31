"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountFormModal } from "./account-form-modal";
import { AccountTreeTable } from "./account-tree-table";
import { buildTree } from "./build-tree";
import { DeleteAccountDialog } from "./delete-account-dialog";
import { formValuesToNode } from "./factories";
import { seedAccounts } from "./seed-accounts";
import { AccountFormValues, AccountNode, AccountTreeNode } from "./types";
import PageWrapper from "@/components/base/PageWrapper";
import { AppButton } from "@/components/base/AppButton";

export interface ChartOfAccountsPageProps {
  /** Defaults to the GL index imported from the uploaded workbook. */
  initialAccounts?: AccountNode[];
  /** Fires on every change with the full flat account list, for API sync. */
  onChange?: (accounts: AccountNode[]) => void;
}

export function ChartOfAccountsPage({
  initialAccounts = seedAccounts,
  onChange,
}: ChartOfAccountsPageProps) {
  const [accounts, setAccounts] = useState<AccountNode[]>(initialAccounts);

  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [editingNode, setEditingNode] = useState<AccountNode | undefined>(undefined);
  const [initialParentId, setInitialParentId] = useState<string | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingNode, setDeletingNode] = useState<AccountNode | null>(null);

  const tree = useMemo(() => buildTree(accounts), [accounts]);

  const update = (next: AccountNode[]) => {
    setAccounts(next);
    onChange?.(next);
  };

  const openCreate = (parentId: string | null = null) => {
    setMode("create");
    setEditingNode(undefined);
    setInitialParentId(parentId);
    setModalOpen(true);
  };

  const openEdit = (node: AccountTreeNode) => {
    setMode("edit");
    setEditingNode(node);
    setModalOpen(true);
  };

  const handleSubmit = (values: AccountFormValues) => {
    if (mode === "create") {
      const node = formValuesToNode(values, undefined, accounts.length + 1);
      update([...accounts, node]);
    } else if (editingNode) {
      const updated = formValuesToNode(values, editingNode, editingNode.sortOrder);
      update(accounts.map((a) => (a.id === editingNode.id ? updated : a)));
    }
  };

  const requestDelete = (node: AccountTreeNode) => {
    setDeletingNode(node);
    setDeleteOpen(true);
  };

  const deletingHasChildren = deletingNode
    ? accounts.some((a) => a.parentId === deletingNode.id)
    : false;

  const confirmDelete = () => {
    if (deletingNode && !deletingHasChildren) {
      update(accounts.filter((a) => a.id !== deletingNode.id));
    }
    setDeleteOpen(false);
    setDeletingNode(null);
  };

  return (
    <PageWrapper>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-color-base">Accounts Head</h1>
          <p className="text-sm text-color-muted">
           Create and manage your all accounts head.
          </p>
        </div>
        <AppButton type="button" onClick={() => openCreate(null)}>
          <Plus size={16} /> Add group
        </AppButton>
      </div>

      <AccountTreeTable
        tree={tree}
        onEdit={openEdit}
        onAddChild={(parentId) => openCreate(parentId)}
        onDelete={requestDelete}
      />

      <AccountFormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        mode={mode}
        allNodes={accounts}
        editingNode={editingNode}
        initialParentId={initialParentId}
        onSubmit={handleSubmit}
      />

      <DeleteAccountDialog
        node={deletingNode}
        hasChildren={deletingHasChildren}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={confirmDelete}
      />
    </PageWrapper>
  );
}
