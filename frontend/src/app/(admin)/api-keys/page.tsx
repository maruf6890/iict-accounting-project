"use client";

import * as React from "react";
import { Copy, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/base/data-table";
import { LoadError } from "@/components/base/load-error";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { AppButton } from "@/components/base/AppButton";
import PageWrapper from "@/components/base/PageWrapper";
import { apiKeyApi, type ApiKey } from "@/lib/api";
import { usePermissions } from "@/lib/use-permissions";

const API_DOCS_URL =
  process.env.NEXT_PUBLIC_API_DOCS_URL ?? (process.env.NODE_ENV === "development" ? "http://localhost:4100/docs" : "");
const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");
const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "Never";

export default function ApiKeysPage() {
  const { canManageUsers } = usePermissions();
  const [rows, setRows] = React.useState<ApiKey[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<unknown>(null);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [nameError, setNameError] = React.useState<string>();
  const [newKey, setNewKey] = React.useState<string | null>(null);
  const [revoking, setRevoking] = React.useState<ApiKey | undefined>();
  const [submitting, setSubmitting] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      setRows(await apiKeyApi.list());
      setLoadError(null);
    } catch (err) {
      setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setNameError("Name the system that will use this key");
    setSubmitting(true);
    try {
      const created = await apiKeyApi.create(name.trim());
      setCreateOpen(false);
      setName("");
      setNewKey(created.key);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRevoke() {
    if (!revoking) return;
    setSubmitting(true);
    try {
      await apiKeyApi.revoke(revoking.id);
      toast.success("API key revoked");
      setRevoking(undefined);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageWrapper>
      <PageHeader
        title="API Keys"
        description="Read-only keys that let other systems fetch funds, groups and account heads."
        actionLabel="Create key"
        onAction={
          canManageUsers
            ? () => {
                setName("");
                setNameError(undefined);
                setCreateOpen(true);
              }
            : undefined
        }
      />

      <div className="mb-4 rounded-lg bg-section p-3 text-sm text-color-muted">
        Send the key in an <code className="font-mono text-xs">X-API-Key</code> header, for example{" "}
        <code className="font-mono text-xs">GET /api/v1/funds/78754/tree</code>.
        {API_DOCS_URL && (
          <>
            {" "}
            Full reference at{" "}
            <a href={API_DOCS_URL} target="_blank" rel="noreferrer" className="text-primary hover:underline">
              the API docs
            </a>
            .
          </>
        )}
      </div>

      {loadError ? (
        <LoadError error={loadError} onRetry={load} />
      ) : (
      <DataTable
        rows={rows}
        loading={loading}
        getRowId={(r) => r.id}
        emptyMessage="No keys yet. Create one for each system that needs access."
        onDelete={(row) => (row.isActive ? setRevoking(row) : undefined)}
        columns={[
          { header: "System", accessor: (r) => <span className="font-medium">{r.name}</span> },
          { header: "Key", accessor: (r) => <span className="font-mono text-xs">{r.keyPrefix}…</span> },
          { header: "Created by", accessor: (r) => r.createdBy ?? "—" },
          { header: "Last used", accessor: (r) => formatDate(r.lastUsedAt) },
          {
            header: "Status",
            accessor: (r) => (
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  r.isActive ? "bg-green-100 text-green-800" : "bg-section text-muted-foreground"
                }`}
              >
                {r.isActive ? "Active" : "Revoked"}
              </span>
            ),
          },
        ]}
      />
      )}

      <Modal
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Create API key"
        description="The key can read funds, groups and account heads. It can't change anything."
        width="480px"
        footer={
          <div className="flex justify-end gap-2">
            <AppButton type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </AppButton>
            <AppButton type="submit" form="api-key-form" loading={submitting}>
              Create key
            </AppButton>
          </div>
        }
      >
        <form id="api-key-form" noValidate onSubmit={handleCreate}>
          <TextInputField
            title="System name"
            required
            placeholder="University finance system"
            value={name}
            error={nameError}
            onChange={(v) => {
              setName(String(v ?? ""));
              setNameError(undefined);
            }}
          />
        </form>
      </Modal>

      <Modal
        open={!!newKey}
        onOpenChange={(o) => !o && setNewKey(null)}
        title="Copy your API key"
        description="This is the only time the full key is shown. Store it somewhere safe."
        width="560px"
        footer={
          <div className="flex justify-end">
            <AppButton type="button" onClick={() => setNewKey(null)}>
              Done
            </AppButton>
          </div>
        }
      >
        <div className="flex items-center gap-2 rounded-md border border-base bg-section p-3">
          <KeyRound size={16} className="shrink-0 text-color-muted" />
          <code className="flex-1 break-all font-mono text-xs">{newKey}</code>
          <AppButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              navigator.clipboard.writeText(newKey ?? "").then(
                () => toast.success("Copied"),
                () => toast.error("Couldn't copy. Select the key and copy it manually.")
              );
            }}
          >
            <Copy size={14} /> Copy
          </AppButton>
        </div>
      </Modal>

      <DeleteDialog
        open={!!revoking}
        onOpenChange={(o) => !o && setRevoking(undefined)}
        title="Revoke API key"
        description={`"${revoking?.name}" will stop working immediately. This can't be undone.`}
        confirmLabel="Revoke"
        loading={submitting}
        onConfirm={handleRevoke}
      />
    </PageWrapper>
  );
}
