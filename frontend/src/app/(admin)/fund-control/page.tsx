"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/base/data-table";
import { DeleteDialog } from "@/components/base/delete-dialog";
import PageWrapper from "@/components/base/PageWrapper";
import { FundForm } from "@/components/modules/fund-control/fund-form";
import { fundApi, type Fund, type FundInput } from "@/lib/api";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

export default function FundControlPage() {
  const [rows, setRows] = React.useState<Fund[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Fund | undefined>();
  const [deleting, setDeleting] = React.useState<Fund | undefined>();
  const [submitting, setSubmitting] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      setRows(await fundApi.list());
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(values: FundInput) {
    setSubmitting(true);
    try {
      if (editing) await fundApi.update(editing.code, values);
      else await fundApi.create(values);
      toast.success(editing ? "Fund updated" : "Fund created");
      setFormOpen(false);
      setEditing(undefined);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setSubmitting(true);
    try {
      await fundApi.remove(deleting.code);
      toast.success("Fund deleted");
      setDeleting(undefined);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  const deletingHasHeads = !!deleting && deleting.groupCount + deleting.headCount > 0;

  return (
    <PageWrapper>
      <PageHeader
        title="Fund Control"
        description="Funds own their groups and account heads."
        actionLabel="Add Fund"
        onAction={() => {
          setEditing(undefined);
          setFormOpen(true);
        }}
      />
      <DataTable
        rows={rows}
        loading={loading}
        getRowId={(r) => r.id}
        emptyMessage="Add your first fund to start building its accounts."
        onEdit={(row) => {
          setEditing(row);
          setFormOpen(true);
        }}
        onDelete={(row) => setDeleting(row)}
        columns={[
          { header: "Code", accessor: (r) => <span className="font-mono text-xs">{r.code}</span> },
          {
            header: "Fund name",
            accessor: (r) => (
              <div>
                <p className="font-medium">{r.nameEn}</p>
                {r.nameBn && <p className="text-xs text-muted">{r.nameBn}</p>}
              </div>
            ),
          },
          { header: "Groups", accessor: (r) => r.groupCount },
          {
            header: "Account heads",
            accessor: (r) => (
              <Link href={`/chart-of-accounts?fund=${encodeURIComponent(r.code)}`} className="text-primary hover:underline">
                {r.headCount}
              </Link>
            ),
          },
          {
            header: "Status",
            accessor: (r) => (
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  r.isActive ? "bg-green-100 text-green-800" : "bg-section text-muted"
                }`}
              >
                {r.isActive ? "Active" : "Inactive"}
              </span>
            ),
          },
        ]}
      />

      <FundForm
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editing}
        submitting={submitting}
        onSubmit={handleSubmit}
      />

      {deletingHasHeads ? (
        <DeleteDialog
          open
          onOpenChange={(o) => !o && setDeleting(undefined)}
          title="Can't delete this fund"
          description={`"${deleting!.nameEn}" still has ${deleting!.groupCount} groups and ${deleting!.headCount} account heads. Edit the fund and switch it to inactive instead.`}
          confirmLabel="OK"
          cancelLabel="Close"
          onConfirm={() => setDeleting(undefined)}
        />
      ) : (
        <DeleteDialog
          open={!!deleting}
          onOpenChange={(o) => !o && setDeleting(undefined)}
          itemName={deleting?.nameEn}
          loading={submitting}
          onConfirm={handleDelete}
        />
      )}
    </PageWrapper>
  );
}
