"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { LoadError } from "@/components/base/load-error";
import { PageHeader } from "@/components/layout/page-header";
import { BankBranchForm } from "@/components/modules/banking/bank-branch-form";
import { BankBranchList } from "@/components/modules/banking/bank-branch-list";
import { Button } from "@/components/ui/button";
import { bankApi, bankBranchApi } from "@/lib/api";
import type { Bank, BankBranch } from "@/lib/types";
import type { BankBranchFormValues } from "@/lib/schemas";
import { AppButton } from "@/components/base/AppButton";
import PageWrapper from "@/components/base/PageWrapper";
import { usePermissions } from "@/lib/use-permissions";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

export default function BankDetailPage() {
  const router = useRouter();
  const params = useParams<{ bankId: string }>();
  const bankKey = params.bankId;

  const { canEdit } = usePermissions();
  const [bank, setBank] = React.useState<Bank | undefined>();
  const [branches, setBranches] = React.useState<BankBranch[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<unknown>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [branchFormOpen, setBranchFormOpen] = React.useState(false);
  const [editingBranch, setEditingBranch] = React.useState<BankBranch | undefined>();
  const [deletingBranch, setDeletingBranch] = React.useState<BankBranch | undefined>();

  // Refetches without blanking the page, so the list updates in place after a save.
  const load = React.useCallback(async () => {
    try {
      const banks = await bankApi.list();
      const selectedBank = banks.find((item) => item.bankCode === bankKey || String(item.bankId) === bankKey);
      setBank(selectedBank);
      setBranches(selectedBank ? await bankBranchApi.list(selectedBank.bankId) : []);
      setLoadError(null);
    } catch (err) {
      setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, [bankKey]);

  React.useEffect(() => {
    if (!bankKey) {
      router.replace("/banking");
      return;
    }
    void load();
  }, [bankKey, load, router]);

  async function submitBranch(values: BankBranchFormValues) {
    setSubmitting(true);
    try {
      if (editingBranch) await bankBranchApi.update(editingBranch.branchId, values);
      else await bankBranchApi.create(values);
      toast.success(editingBranch ? "Branch updated" : "Branch created");
      setBranchFormOpen(false);
      setEditingBranch(undefined);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading && !bank) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (loadError) {
    return (
      <PageWrapper>
        <LoadError error={loadError} onRetry={load} />
      </PageWrapper>
    );
  }

  if (!bank) {
    return (
      <div className="space-y-4">
        <PageHeader title="Bank not found" description="The bank you selected does not exist." />
        <Button asChild variant="outline">
          <Link href="/banking">Back to Banking</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageWrapper>
        <div className="flex items-center justify-between gap-3">
          <PageHeader title={bank.bankName} description="Branches attached to this bank." />
          <Button asChild variant="outline">
            <Link href="/banking">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </Button>
        </div>

        {canEdit && (
          <div className="flex justify-end">
            <AppButton
              onClick={() => {
                setEditingBranch(undefined);
                setBranchFormOpen(true);
              }}
            >
              + Add Branch
            </AppButton>
          </div>
        )}

        <BankBranchList
          rows={branches}
          bankCode={bank.bankCode}
          loading={loading}
          onEdit={
            canEdit
              ? (row) => {
                  setEditingBranch(row);
                  setBranchFormOpen(true);
                }
              : undefined
          }
          onDelete={canEdit ? setDeletingBranch : undefined}
        />

        <BankBranchForm
          open={branchFormOpen}
          onOpenChange={setBranchFormOpen}
          initial={editingBranch}
          initialBankId={bank.bankId}
          banks={[bank]}
          submitting={submitting}
          onSubmit={submitBranch}
        />

        <DeleteDialog
          open={!!deletingBranch}
          onOpenChange={(open) => !open && setDeletingBranch(undefined)}
          itemName={deletingBranch?.branchName}
          loading={submitting}
          onConfirm={async () => {
            if (!deletingBranch) return;
            setSubmitting(true);
            try {
              await bankBranchApi.remove(deletingBranch.branchId);
              toast.success("Branch deleted");
              setDeletingBranch(undefined);
              await load();
            } catch (err) {
              toast.error(errorMessage(err));
            } finally {
              setSubmitting(false);
            }
          }}
        />
      </PageWrapper>
    </div>
  );
}