"use client";
import * as React from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Tabs } from "@/components/ui/tabs";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { BankList } from "@/components/modules/banking/bank-list";
import { BankForm } from "@/components/modules/banking/bank-form";
import { BankBranchList } from "@/components/modules/banking/bank-branch-list";
import { BankBranchForm } from "@/components/modules/banking/bank-branch-form";
import { BankAccountList } from "@/components/modules/banking/bank-account-list";
import { BankAccountForm } from "@/components/modules/banking/bank-account-form";
import { bankApi, bankBranchApi, bankAccountApi, fundControlApi, chartOfAccountsApi } from "@/lib/api";
import type { Bank, BankAccount, BankBranch, ChartOfAccount, FundControl } from "@/lib/types";
import type { BankAccountFormValues, BankBranchFormValues, BankFormValues } from "@/lib/schemas";

export default function BankingPage() {
  const [tab, setTab] = React.useState("banks");

  const [banks, setBanks] = React.useState<Bank[]>([]);
  const [branches, setBranches] = React.useState<BankBranch[]>([]);
  const [accounts, setAccounts] = React.useState<BankAccount[]>([]);
  const [fundControls, setFundControls] = React.useState<FundControl[]>([]);
  const [chartOfAccounts, setChartOfAccounts] = React.useState<ChartOfAccount[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);

  const [bankFormOpen, setBankFormOpen] = React.useState(false);
  const [editingBank, setEditingBank] = React.useState<Bank | undefined>();
  const [deletingBank, setDeletingBank] = React.useState<Bank | undefined>();

  const [branchFormOpen, setBranchFormOpen] = React.useState(false);
  const [editingBranch, setEditingBranch] = React.useState<BankBranch | undefined>();
  const [deletingBranch, setDeletingBranch] = React.useState<BankBranch | undefined>();

  const [accountFormOpen, setAccountFormOpen] = React.useState(false);
  const [editingAccount, setEditingAccount] = React.useState<BankAccount | undefined>();
  const [deletingAccount, setDeletingAccount] = React.useState<BankAccount | undefined>();

  const load = React.useCallback(async () => {
    setLoading(true);
    const [b, br, acc, fc, coa] = await Promise.all([
      bankApi.list(),
      bankBranchApi.list(),
      bankAccountApi.list(),
      fundControlApi.list(),
      chartOfAccountsApi.list(),
    ]);
    setBanks(b);
    setBranches(br);
    setAccounts(acc);
    setFundControls(fc);
    setChartOfAccounts(coa);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function submitBank(values: BankFormValues) {
    setSubmitting(true);
    try {
      if (editingBank) await bankApi.update(editingBank.bankId, values);
      else await bankApi.create(values);
      setBankFormOpen(false);
      setEditingBank(undefined);
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  async function submitBranch(values: BankBranchFormValues) {
    setSubmitting(true);
    try {
      if (editingBranch) await bankBranchApi.update(editingBranch.branchId, values);
      else await bankBranchApi.create(values);
      setBranchFormOpen(false);
      setEditingBranch(undefined);
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  async function submitAccount(values: BankAccountFormValues) {
    setSubmitting(true);
    try {
      if (editingAccount) await bankAccountApi.update(editingAccount.bankAccountId, values);
      else await bankAccountApi.create(values);
      setAccountFormOpen(false);
      setEditingAccount(undefined);
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader title="Banking" description="Banks, branches and linked accounts." />
      <div className="mb-4">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "banks", label: "Banks" },
            { value: "branches", label: "Branches" },
            { value: "accounts", label: "Accounts" },
          ]}
        />
      </div>

      {tab === "banks" && (
        <>
          <div className="flex justify-end mb-3">
            <button
              className="text-sm text-primary font-medium"
              onClick={() => {
                setEditingBank(undefined);
                setBankFormOpen(true);
              }}
            >
              + Add Bank
            </button>
          </div>
          <BankList
            rows={banks}
            loading={loading}
            onEdit={(row) => {
              setEditingBank(row);
              setBankFormOpen(true);
            }}
            onDelete={setDeletingBank}
          />
          <BankForm open={bankFormOpen} onOpenChange={setBankFormOpen} initial={editingBank} submitting={submitting} onSubmit={submitBank} />
          <DeleteDialog
            open={!!deletingBank}
            onOpenChange={(o) => !o && setDeletingBank(undefined)}
            itemName={deletingBank?.bankName}
            loading={submitting}
            onConfirm={async () => {
              if (!deletingBank) return;
              setSubmitting(true);
              try {
                await bankApi.remove(deletingBank.bankId);
                setDeletingBank(undefined);
                await load();
              } finally {
                setSubmitting(false);
              }
            }}
          />
        </>
      )}

      {tab === "branches" && (
        <>
          <div className="flex justify-end mb-3">
            <button
              className="text-sm text-primary font-medium"
              onClick={() => {
                setEditingBranch(undefined);
                setBranchFormOpen(true);
              }}
            >
              + Add Branch
            </button>
          </div>
          <BankBranchList
            rows={branches}
            banks={banks}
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
            banks={banks}
            submitting={submitting}
            onSubmit={submitBranch}
          />
          <DeleteDialog
            open={!!deletingBranch}
            onOpenChange={(o) => !o && setDeletingBranch(undefined)}
            itemName={deletingBranch?.branchName}
            loading={submitting}
            onConfirm={async () => {
              if (!deletingBranch) return;
              setSubmitting(true);
              try {
                await bankBranchApi.remove(deletingBranch.branchId);
                setDeletingBranch(undefined);
                await load();
              } finally {
                setSubmitting(false);
              }
            }}
          />
        </>
      )}

      {tab === "accounts" && (
        <>
          <div className="flex justify-end mb-3">
            <button
              className="text-sm text-primary font-medium"
              onClick={() => {
                setEditingAccount(undefined);
                setAccountFormOpen(true);
              }}
            >
              + Add Bank Account
            </button>
          </div>
          <BankAccountList
            rows={accounts}
            branches={branches}
            fundControls={fundControls}
            chartOfAccounts={chartOfAccounts}
            loading={loading}
            onEdit={(row) => {
              setEditingAccount(row);
              setAccountFormOpen(true);
            }}
            onDelete={setDeletingAccount}
          />
          <BankAccountForm
            open={accountFormOpen}
            onOpenChange={setAccountFormOpen}
            initial={editingAccount}
            branches={branches}
            fundControls={fundControls}
            chartOfAccounts={chartOfAccounts}
            submitting={submitting}
            onSubmit={submitAccount}
          />
          <DeleteDialog
            open={!!deletingAccount}
            onOpenChange={(o) => !o && setDeletingAccount(undefined)}
            itemName={deletingAccount?.accountName}
            loading={submitting}
            onConfirm={async () => {
              if (!deletingAccount) return;
              setSubmitting(true);
              try {
                await bankAccountApi.remove(deletingAccount.bankAccountId);
                setDeletingAccount(undefined);
                await load();
              } finally {
                setSubmitting(false);
              }
            }}
          />
        </>
      )}
    </div>
  );
}
