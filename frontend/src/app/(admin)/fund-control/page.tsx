"use client";
import * as React from "react";
import { PageHeader } from "@/components/layout/page-header";
import { FundControlList } from "@/components/modules/fund-control/fund-control-list";
import { FundControlForm } from "@/components/modules/fund-control/fund-control-form";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { fundControlApi, userApi } from "@/lib/api";
import type { FundControl, User } from "@/lib/types";
import type { FundControlFormValues } from "@/lib/schemas";
import PageWrapper from "@/components/base/PageWrapper";

export default function FundControlPage() {
  const [rows, setRows] = React.useState<FundControl[]>([]);
  const [employees, setEmployees] = React.useState<User[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<FundControl | undefined>();
  const [deleting, setDeleting] = React.useState<FundControl | undefined>();
  const [submitting, setSubmitting] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const [fc, users] = await Promise.all([fundControlApi.list(), userApi.list()]);
    setRows(fc);
    setEmployees(users);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(values: FundControlFormValues) {
    setSubmitting(true);
    try {
      if (editing) {
        await fundControlApi.update(editing.fundControlId, values);
      } else {
        await fundControlApi.create(values);
      }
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
      await fundControlApi.remove(deleting.fundControlId);
      setDeleting(undefined);
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  return (

    <PageWrapper>
      <PageHeader
        title="Fund Control"
        description="Funds like the SUST Development Project, Revenue, Capital Fund and Benevolent Fund."
        actionLabel="Add Fund Control"
        onAction={() => {
          setEditing(undefined);
          setFormOpen(true);
        }}
      />
      <FundControlList
        rows={rows}
        employees={employees}
        loading={loading}
        onEdit={(row) => {
          setEditing(row);
          setFormOpen(true);
        }}
        onDelete={(row) => setDeleting(row)}
      />
      <FundControlForm
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editing}
        employees={employees}
        submitting={submitting}
        onSubmit={handleSubmit}
      />
      <DeleteDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(undefined)}
        itemName={deleting?.fundControlName}
        loading={submitting}
        onConfirm={handleDelete}
      />
    </PageWrapper>

  );
}
