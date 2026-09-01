"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { PageHeader } from "@/components/layout/page-header";
import { BankBranchForm } from "@/components/modules/banking/bank-branch-form";
import { BankBranchList } from "@/components/modules/banking/bank-branch-list";
import { Button } from "@/components/ui/button";
import { bankApi, bankBranchApi } from "@/lib/api";
import type { Bank, BankBranch } from "@/lib/types";
import type { BankBranchFormValues } from "@/lib/schemas";
import { AppButton } from "@/components/base/AppButton";
import PageWrapper from "@/components/base/PageWrapper";


export default function BankDetailPage() {
  const router = useRouter();
  const params = useParams<{ bankId: string }>();
  const bankKey = params.bankId;

  const [bank, setBank] = React.useState<Bank | undefined>();
  const [branches, setBranches] = React.useState<BankBranch[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [branchFormOpen, setBranchFormOpen] = React.useState(false);
  const [editingBranch, setEditingBranch] = React.useState<BankBranch | undefined>();
  const [deletingBranch, setDeletingBranch] = React.useState<BankBranch | undefined>();

  React.useEffect(() => {
    if (!bankKey) {
      router.replace("/banking");
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    Promise.all([bankApi.list(), bankBranchApi.list()]).then(([banks, bankBranches]) => {
      const selectedBank = banks.find((item) => String(item.bankId) === bankKey);
      setBank(selectedBank);
      setBranches(
        selectedBank ? bankBranches.filter((branch) => branch.bankId === selectedBank.bankId) : []
      );
      setLoading(false);
    });
  }, [bankKey, router]);

  async function submitBranch(values: BankBranchFormValues) {
    setSubmitting(true);
    try {
      if (editingBranch) await bankBranchApi.update(editingBranch.branchId, values);
      else await bankBranchApi.create(values);
      setBranchFormOpen(false);
      setEditingBranch(undefined);
      setLoading(true);
      const [banks, bankBranches] = await Promise.all([bankApi.list(), bankBranchApi.list()]);
      console.log("BANKS:", banks);
      console.log("BRANCHES:", bankBranches);
      const selectedBank = banks.find((item) => item.bankCode === bankKey || String(item.bankId) === bankKey);
      setBank(selectedBank);
      setBranches(selectedBank ? bankBranches.filter((branch) => branch.bankId === selectedBank.bankId) : []);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-muted">Loading…</p>;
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

        <div className="flex justify-end">
          <AppButton onClick={() => setBranchFormOpen(true)}>+ Add Branch</AppButton>
        </div>

        <BankBranchList
          rows={branches}
          bankCode={bank.bankCode}
          loading={loading}
          onEdit={(row) => {
            setEditingBranch(row);
            setBranchFormOpen(true);
          }}
          onDelete={setDeletingBranch}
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
              setDeletingBranch(undefined);
              const [banks, bankBranches] = await Promise.all([bankApi.list(), bankBranchApi.list()]);
              const selectedBank = banks.find((item) => item.bankCode === bankKey || String(item.bankId) === bankKey);
              setBank(selectedBank);
              setBranches(selectedBank ? bankBranches.filter((branch) => branch.bankId === selectedBank.bankId) : []);
            } finally {
              setSubmitting(false);
            }
          }}
        />
      </PageWrapper>
    </div>
  );
}