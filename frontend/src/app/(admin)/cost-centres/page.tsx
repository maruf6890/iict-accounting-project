"use client";
import * as React from "react";
import { PageHeader } from "@/components/layout/page-header";
import { CostCentreList } from "@/components/modules/cost-centres/cost-centre-list";
import { CostCentreForm } from "@/components/modules/cost-centres/cost-centre-form";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { costCentreApi } from "@/lib/api";
import type { CostCentre } from "@/lib/types";
import type { CostCentreFormValues } from "@/lib/schemas";

export default function CostCentresPage() {
  const [rows, setRows] = React.useState<CostCentre[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<CostCentre | undefined>();
  const [deleting, setDeleting] = React.useState<CostCentre | undefined>();
  const [submitting, setSubmitting] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    setRows(await costCentreApi.list());
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(values: CostCentreFormValues) {
    setSubmitting(true);
    try {
      if (editing) await costCentreApi.update(editing.costCentreId, values);
      else await costCentreApi.create(values);
      setFormOpen(false);
      setEditing(undefined);
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setSubmitting(true);
    try {
      await costCentreApi.remove(deleting.costCentreId);
      setDeleting(undefined);
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Cost Centres"
        description="Cost centres and institutes, e.g. IICT."
        actionLabel="Add Cost Centre"
        onAction={() => {
          setEditing(undefined);
          setFormOpen(true);
        }}
      />
      <CostCentreList
        rows={rows}
        loading={loading}
        onEdit={(row) => {
          setEditing(row);
          setFormOpen(true);
        }}
        onDelete={(row) => setDeleting(row)}
      />
      <CostCentreForm open={formOpen} onOpenChange={setFormOpen} initial={editing} submitting={submitting} onSubmit={handleSubmit} />
      <DeleteDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(undefined)}
        itemName={deleting?.name}
        loading={submitting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
