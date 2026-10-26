"use client";
import * as React from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { SelectField } from "@/components/base/select-field";
import { TextInputField } from "@/components/base/text-input-field";
import { BankList } from "@/components/modules/banking/bank-list";
import { BankForm } from "@/components/modules/banking/bank-form";
import { bankApi } from "@/lib/api";
import type { Bank } from "@/lib/types";
import type { BankFormValues } from "@/lib/schemas";
import { AppButton } from "@/components/base/AppButton";
import PageWrapper from "@/components/base/PageWrapper";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

export default function BankingPage() {
  const [banks, setBanks] = React.useState<Bank[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [bankSearch, setBankSearch] = React.useState("");
  const [bankStatusFilter, setBankStatusFilter] = React.useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const [bankFormOpen, setBankFormOpen] = React.useState(false);
  const [editingBank, setEditingBank] = React.useState<Bank | undefined>();
  const [deletingBank, setDeletingBank] = React.useState<Bank | undefined>();

  const load = React.useCallback(async () => {
    try {
      setBanks(await bankApi.list());
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const filteredBanks = React.useMemo(() => {
    const query = bankSearch.trim().toLowerCase();
    return banks.filter((bank) => {
      const matchesSearch =
        query.length === 0 ||
        [bank.bankName, bank.bankCode, bank.status]
          .join(" ")
          .toLowerCase()
          .includes(query);
      const matchesStatus = bankStatusFilter === "ALL" || bank.status === bankStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [banks, bankSearch, bankStatusFilter]);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function submitBank(values: BankFormValues) {
    setSubmitting(true);
    try {
      if (editingBank) await bankApi.update(editingBank.bankId, values);
      else await bankApi.create(values);
      toast.success(editingBank ? "Bank updated" : "Bank created");
      setBankFormOpen(false);
      setEditingBank(undefined);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageWrapper>
      <PageHeader title="Banking" description="Banks list." />
      <div className="mb-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_220px]">
        <TextInputField
          title="Search banks"
          placeholder="Search by name or code"
          value={bankSearch}
          onChange={(value) => setBankSearch(typeof value === "string" ? value : "")}
        />
        <SelectField
          title="Status"
          value={bankStatusFilter}
          onChange={(value) => setBankStatusFilter(value as "ALL" | "ACTIVE" | "INACTIVE")}
          options={[
            { label: "All", value: "ALL" },
            { label: "Active", value: "ACTIVE" },
            { label: "Inactive", value: "INACTIVE" },
          ]}
        />
      </div>
      <div className="flex justify-end mb-3">
        <AppButton
          onClick={() => {
            setEditingBank(undefined);
            setBankFormOpen(true);
          }}
        >
          + Add Bank
        </AppButton>

      </div>
      <BankList
        rows={filteredBanks}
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
            toast.success("Bank deleted");
            setDeletingBank(undefined);
            await load();
          } catch (err) {
            toast.error(errorMessage(err));
          } finally {
            setSubmitting(false);
          }
        }}
      />
    </PageWrapper>
  );
}
