"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { BankAccountForm } from "@/components/modules/banking/bank-account-form";
import { BankAccountList } from "@/components/modules/banking/bank-account-list";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { LoadError } from "@/components/base/load-error";
import { Button } from "@/components/ui/button";
import { bankAccountApi, bankApi, bankBranchApi, fundApi, type Fund } from "@/lib/api";
import type { Bank, BankAccount, BankBranch } from "@/lib/types";
import type { BankAccountFormValues } from "@/lib/schemas";
import { AppButton } from "@/components/base/AppButton";
import PageWrapper from "@/components/base/PageWrapper";
import { usePermissions } from "@/lib/use-permissions";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

export default function BranchAccountsPage() {
  const router = useRouter();
  const params = useParams<{ bankId: string; branchId: string }>();
  const bankKey = params.bankId;
  const branchKey = params.branchId;

  const { canEdit } = usePermissions();
  const [bank, setBank] = React.useState<Bank | undefined>();
  const [branch, setBranch] = React.useState<BankBranch | undefined>();
  const [accounts, setAccounts] = React.useState<BankAccount[]>([]);
  const [funds, setFunds] = React.useState<Fund[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<unknown>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [accountFormOpen, setAccountFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<BankAccount | undefined>();
  const [deleting, setDeleting] = React.useState<BankAccount | undefined>();

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const [banks, bankBranches, fundList] = await Promise.all([bankApi.list(), bankBranchApi.list(), fundApi.list()]);
      const selectedBank = banks.find((item) => item.bankCode === bankKey || String(item.bankId) === bankKey);
      const ownBranches = bankBranches.filter((item) => item.bankId === selectedBank?.bankId);
      // Links use the ID; the name form is only kept for old bookmarks.
      const selectedBranch =
        ownBranches.find((item) => String(item.branchId) === branchKey) ??
        ownBranches.find((item) => slugify(item.branchName) === branchKey);

      setBank(selectedBank);
      setBranch(selectedBranch);
      setFunds(fundList);
      setAccounts(selectedBranch ? await bankAccountApi.list({ branchId: selectedBranch.branchId }) : []);
      setLoadError(null);
    } catch (err) {
      setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, [bankKey, branchKey]);

  React.useEffect(() => {
    if (!bankKey || !branchKey) {
      router.replace("/banking");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [bankKey, branchKey, load, router]);

  async function submitAccount(values: BankAccountFormValues) {
    setSubmitting(true);
    try {
      if (editing) await bankAccountApi.update(editing.bankAccountId, values);
      else await bankAccountApi.create(values);
      toast.success(editing ? "Bank account updated" : "Bank account created");
      setAccountFormOpen(false);
      setEditing(undefined);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteAccount() {
    if (!deleting) return;
    setSubmitting(true);
    try {
      await bankAccountApi.remove(deleting.bankAccountId);
      toast.success("Bank account deleted");
      setDeleting(undefined);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading && !branch) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (loadError) {
    return (
      <PageWrapper>
        <LoadError error={loadError} onRetry={load} />
      </PageWrapper>
    );
  }

  if (!bank || !branch) {
    return (
      <div className="space-y-4">
        <PageHeader title="Branch not found" description="The branch you selected does not exist." />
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
          <PageHeader title={branch.branchName} description={`${bank.bankName} bank accounts.`} />
          <Button asChild variant="outline">
            <Link href={`/banking/${bank.bankId}`}>
              <ArrowLeft className="h-4 w-4" />
              Back to Branches
            </Link>
          </Button>
        </div>

        {canEdit && (
          <div className="flex justify-end">
            <AppButton
              onClick={() => {
                setEditing(undefined);
                setAccountFormOpen(true);
              }}
            >
              + Add Bank Account
            </AppButton>
          </div>
        )}

        <BankAccountList
          rows={accounts}
          loading={loading}
          onEdit={
            canEdit
              ? (row) => {
                  setEditing(row);
                  setAccountFormOpen(true);
                }
              : undefined
          }
          onDelete={canEdit ? (row) => setDeleting(row) : undefined}
        />

        <BankAccountForm
          open={accountFormOpen}
          onOpenChange={setAccountFormOpen}
          initial={editing}
          initialBranchId={branch.branchId}
          branches={[branch]}
          funds={funds}
          submitting={submitting}
          onSubmit={submitAccount}
        />

        <DeleteDialog
          open={!!deleting}
          onOpenChange={(o) => !o && setDeleting(undefined)}
          itemName={deleting?.accountName}
          loading={submitting}
          onConfirm={deleteAccount}
        />
      </PageWrapper>
    </div>
  );
}
