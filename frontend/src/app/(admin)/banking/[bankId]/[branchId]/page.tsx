"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { BankAccountForm } from "@/components/modules/banking/bank-account-form";
import { BankAccountList } from "@/components/modules/banking/bank-account-list";
import { Button } from "@/components/ui/button";
import { bankAccountApi, bankApi, bankBranchApi, chartOfAccountsApi, fundControlApi } from "@/lib/api";
import type { Bank, BankAccount, BankBranch, ChartOfAccount, FundControl } from "@/lib/types";
import type { BankAccountFormValues } from "@/lib/schemas";
import { AppButton } from "@/components/base/AppButton";
import PageWrapper from "@/components/base/PageWrapper";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function BranchAccountsPage() {
  const router = useRouter();
  const params = useParams<{ bankId: string; branchId: string }>();
  const bankKey = params.bankId;
  const branchKey = params.branchId;

  const [bank, setBank] = React.useState<Bank | undefined>();
  const [branch, setBranch] = React.useState<BankBranch | undefined>();
  const [accounts, setAccounts] = React.useState<BankAccount[]>([]);
  const [fundControls, setFundControls] = React.useState<FundControl[]>([]);
  const [chartOfAccounts, setChartOfAccounts] = React.useState<ChartOfAccount[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [accountFormOpen, setAccountFormOpen] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const [banks, bankBranches, bankAccounts, controls, accountsList] = await Promise.all([
      bankApi.list(),
      bankBranchApi.list(),
      bankAccountApi.list(),
      fundControlApi.list(),
      chartOfAccountsApi.list(),
    ]);
    const selectedBank = banks.find((item) => item.bankCode === bankKey || String(item.bankId) === bankKey);
    const selectedBranch = bankBranches.find(
      (item) => selectedBank && item.bankId === selectedBank.bankId && (slugify(item.branchName) === branchKey || String(item.branchId) === branchKey)
    );

    setBank(selectedBank);
    setBranch(selectedBranch);
    setAccounts(selectedBranch ? bankAccounts.filter((item) => item.branchId === selectedBranch.branchId) : []);
    setFundControls(controls);
    setChartOfAccounts(accountsList);
    setLoading(false);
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
      await bankAccountApi.create(values);
      setAccountFormOpen(false);
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-muted">Loading…</p>;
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

        <div className="flex justify-end">
          {/* <Button onClick={() => setAccountFormOpen(true)}>+ Add Bank Account</Button> */}
          <AppButton
            onClick={() => setAccountFormOpen(true)}
            loading={submitting}
          >+ Add Bank Account</AppButton>

        </div>

        <BankAccountList rows={accounts} fundControls={fundControls} chartOfAccounts={chartOfAccounts} loading={false} />

        <BankAccountForm
          open={accountFormOpen}
          onOpenChange={setAccountFormOpen}
          initialBranchId={branch.branchId}
          branches={[branch]}
          fundControls={fundControls}
          chartOfAccounts={chartOfAccounts}
          submitting={submitting}
          onSubmit={submitAccount}
        />
      </PageWrapper>
    </div>
  );
}