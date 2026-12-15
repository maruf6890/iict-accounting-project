"use client";
import { toEnDigits } from "@/lib/bn";
import * as React from "react";
import { toast } from "sonner";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { DeleteDialog } from "@/components/base/delete-dialog";
import { LoadError } from "@/components/base/load-error";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BankList } from "@/components/modules/banking/bank-list";
import { BankForm } from "@/components/modules/banking/bank-form";
import { bankApi } from "@/lib/api";
import { useRole } from "@/lib/use-role";
import type { Bank } from "@/lib/types";
import type { BankFormValues } from "@/lib/schemas";
import PageWrapper from "@/components/base/PageWrapper";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

export default function BankingPage() {
  const { canEdit } = useRole();
  const [banks, setBanks] = React.useState<Bank[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<unknown>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [bankSearch, setBankSearch] = React.useState("");
  const [bankStatusFilter, setBankStatusFilter] = React.useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const [bankFormOpen, setBankFormOpen] = React.useState(false);
  const [editingBank, setEditingBank] = React.useState<Bank | undefined>();
  const [deletingBank, setDeletingBank] = React.useState<Bank | undefined>();

  const load = React.useCallback(async () => {
    try {
      setBanks(await bankApi.list());
      setLoadError(null);
    } catch (err) {
      setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const filteredBanks = React.useMemo(() => {
    // Codes are stored with western digits; a search typed in Bengali digits still finds them.
    const query = toEnDigits(bankSearch.trim().toLowerCase());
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
      <PageHeader
        title="Banking"
        description="Banks, their branches and accounts."
        actionLabel="Add Bank"
        onAction={
          canEdit
            ? () => {
                setEditingBank(undefined);
                setBankFormOpen(true);
              }
            : undefined
        }
      />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search banks"
            placeholder="Search by name or code"
            value={bankSearch}
            onChange={(e) => setBankSearch(e.target.value)}
            className="h-9 border-base bg-surface pl-9 hover:border-hover"
          />
        </div>
        <Select value={bankStatusFilter} onValueChange={(value) => setBankStatusFilter(value as "ALL" | "ACTIVE" | "INACTIVE")}>
          <SelectTrigger aria-label="Status" className="w-full border-base bg-surface px-3 hover:border-hover data-[size=default]:h-9 sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="start">
            <SelectItem value="ALL">All statuses</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="INACTIVE">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {loadError ? (
        <LoadError error={loadError} onRetry={load} />
      ) : (
      <BankList
        rows={filteredBanks}
        loading={loading}
        emptyMessage={banks.length > 0 ? "No banks match your search." : "No banks yet."}
        onEdit={
          canEdit
            ? (row) => {
                setEditingBank(row);
                setBankFormOpen(true);
              }
            : undefined
        }
        onDelete={canEdit ? setDeletingBank : undefined}
      />
      )}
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
