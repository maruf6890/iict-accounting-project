"use client";

import { toBnDigits, toEnDigits } from "@/lib/bn";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import PageWrapper from "@/components/base/PageWrapper";
import PageHeader from "@/components/base/PageHeader";
import { LoadError } from "@/components/base/load-error";
import { AppButton } from "@/components/base/AppButton";
import { SelectField } from "@/components/base/select-field";
import { TextInputField } from "@/components/base/text-input-field";
import { accountHeadApi, fundApi, type Fund } from "@/lib/api";
import { useRole } from "@/lib/use-role";
import { AccountFormModal } from "./account-form-modal";
import { AccountTreeTable } from "./account-tree-table";
import { buildTree } from "./build-tree";
import { DeleteAccountDialog } from "./delete-account-dialog";
import { AccountFormValues, AccountHead, AccountTreeNode } from "./types";

const LAST_FUND_KEY = "accounts_head_fund";
const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

function readLastFund(): string | null {
  try {
    return localStorage.getItem(LAST_FUND_KEY);
  } catch {
    return null;
  }
}

/** Keeps matching rows plus every ancestor, so search results still show their group. */
function filterWithAncestors(nodes: AccountHead[], term: string): AccountHead[] {
  // Codes are stored with western digits; a search typed in Bengali digits still finds them.
  const q = toEnDigits(term.trim().toLowerCase());
  if (!q) return nodes;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const keep = new Set<string>();
  for (const n of nodes) {
    const hit = [n.code, n.nameEn, n.nameBn].some((v) => v && toEnDigits(v.toLowerCase()).includes(q));
    if (!hit) continue;
    for (let cur: AccountHead | undefined = n; cur && !keep.has(cur.id); cur = cur.parentId ? byId.get(cur.parentId) : undefined) {
      keep.add(cur.id);
    }
  }
  return nodes.filter((n) => keep.has(n.id));
}

export function ChartOfAccountsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { canEdit } = useRole();
  const [funds, setFunds] = useState<Fund[]>([]);
  const [fundCode, setFundCode] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<AccountHead[]>([]);
  const [loading, setLoading] = useState(true);
  const [fundsError, setFundsError] = useState<unknown>(null);
  const [accountsError, setAccountsError] = useState<unknown>(null);
  const [search, setSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [editingNode, setEditingNode] = useState<AccountHead | undefined>(undefined);
  const [initialParentId, setInitialParentId] = useState<string | null>(null);
  const [deletingNode, setDeletingNode] = useState<AccountHead | null>(null);

  const fund = funds.find((f) => f.code === fundCode);

  // Load funds once and pick the one from ?fund=, else the last used, else the first.
  const loadFunds = useCallback(
    () =>
    fundApi
      .list()
      .then((list) => {
        setFundsError(null);
        setFunds(list);
        const wanted = searchParams.get("fund") ?? readLastFund();
        const initial = list.find((f) => f.code === wanted) ?? list.find((f) => f.isActive) ?? list[0];
        setFundCode(initial?.code ?? null);
        if (!initial) setLoading(false);
      })
      .catch((err) => {
        setFundsError(err);
        setLoading(false);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    loadFunds();
  }, [loadFunds]);

  const loadAccounts = useCallback(async () => {
    if (!fund) return;
    setLoading(true);
    try {
      setAccounts(await accountHeadApi.listByFund(fund.id));
      setAccountsError(null);
    } catch (err) {
      setAccounts([]);
      setAccountsError(err);
    } finally {
      setLoading(false);
    }
  }, [fund]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const selectFund = (code: string) => {
    setFundCode(code);
    setSearch("");
    try {
      localStorage.setItem(LAST_FUND_KEY, code);
    } catch {
      // remembering the fund is only a convenience
    }
    router.replace(`/chart-of-accounts?fund=${encodeURIComponent(code)}`, { scroll: false });
  };

  const tree = useMemo(() => buildTree(filterWithAncestors(accounts, search)), [accounts, search]);

  const openCreate = (parent: AccountTreeNode | null = null) => {
    setMode("create");
    setEditingNode(undefined);
    setInitialParentId(parent?.id ?? null);
    setModalOpen(true);
  };

  const openEdit = (node: AccountTreeNode) => {
    setMode("edit");
    setEditingNode(node);
    setModalOpen(true);
  };

  const handleSubmit = async (values: AccountFormValues) => {
    if (!fund) return;
    setSubmitting(true);
    const payload = {
      fundId: fund.id,
      code: values.code.trim() || null,
      nameEn: values.nameEn.trim(),
      nameBn: values.nameBn.trim() || null,
      accountType: values.accountType,
      parentId: values.parentId,
      isGroup: values.isGroup,
      isActive: values.isActive,
    };
    try {
      if (mode === "create") {
        const siblings = accounts.filter((a) => a.parentId === values.parentId);
        await accountHeadApi.create({
          ...payload,
          sortOrder: siblings.reduce((max, a) => Math.max(max, a.sortOrder), 0) + 1,
        });
        toast.success(values.isGroup ? "Group created" : "Account head created");
      } else if (editingNode) {
        await accountHeadApi.update(editingNode.id, payload);
        toast.success("Changes saved");
      }
      setModalOpen(false);
      await loadAccounts();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const saveHeadings = async (node: AccountHead, labels: Record<string, string> | null) => {
    try {
      await accountHeadApi.update(node.id, { detailLabels: labels });
      toast.success(labels ? "Headings saved" : "Headings cleared");
      await loadAccounts();
    } catch (err) {
      toast.error(errorMessage(err));
      throw err; // keep the panel open
    }
  };

  const deletingHasChildren = deletingNode ? accounts.some((a) => a.parentId === deletingNode.id) : false;

  const confirmDelete = async () => {
    if (!deletingNode || deletingHasChildren) return;
    setSubmitting(true);
    try {
      await accountHeadApi.remove(deletingNode.id);
      toast.success("Deleted");
      setDeletingNode(null);
      await loadAccounts();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const groupCount = accounts.filter((a) => a.isGroup).length;

  return (
    <PageWrapper>
      <PageHeader
        title="Accounts Head"
        description="Groups and account heads for the selected fund."
        actions={
          canEdit && (
            <AppButton type="button" onClick={() => openCreate(null)} disabled={!fund}>
              <Plus size={16} /> Add group
            </AppButton>
          )
        }
      />

      <div className="grid grid-cols-1 gap-3 rounded-lg bg-section p-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end">
        <SelectField
          title="Fund control"
          searchable
          options={funds.map((f) => ({
            label: `${toBnDigits(f.code)} · ${f.nameEn}${f.isActive ? "" : " (inactive)"}`,
            value: f.code,
          }))}
          value={fundCode ?? undefined}
          onChange={(v) => selectFund(v as string)}
        />
        <TextInputField
          title="Search"
          placeholder="Code or name"
          value={search}
          onChange={(v) => setSearch(String(v ?? ""))}
        />
        <p className="pb-2 text-xs text-color-muted">
          {groupCount} groups · {accounts.length - groupCount} heads
        </p>
      </div>

      {fundsError || accountsError ? (
        <LoadError error={fundsError ?? accountsError} onRetry={fundsError ? loadFunds : loadAccounts} />
      ) : (
      <AccountTreeTable
        tree={tree}
        loading={loading}
        readOnly={!canEdit}
        emptyMessage={
          !fund
            ? canEdit
              ? "Create a fund under Fund Control first."
              : "No funds yet."
            : search
              ? "No groups or heads match your search."
              : canEdit
                ? "This fund has no groups yet. Add one to start."
                : "This fund has no groups yet."
        }
        onEdit={openEdit}
        onAddChild={openCreate}
        onDelete={setDeletingNode}
        onSaveHeadings={saveHeadings}
      />
      )}

      <AccountFormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        mode={mode}
        fundName={fund ? `${toBnDigits(fund.code)} · ${fund.nameEn}` : ""}
        allNodes={accounts}
        editingNode={editingNode}
        initialParentId={initialParentId}
        submitting={submitting}
        onSubmit={handleSubmit}
      />

      <DeleteAccountDialog
        node={deletingNode}
        hasChildren={deletingHasChildren}
        open={!!deletingNode}
        onOpenChange={(o) => !o && setDeletingNode(null)}
        loading={submitting}
        onConfirm={confirmDelete}
      />
    </PageWrapper>
  );
}
