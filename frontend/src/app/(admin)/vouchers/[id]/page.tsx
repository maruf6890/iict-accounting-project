"use client";
import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { VoucherForm } from "@/components/modules/vouchers/voucher-form";
import {
  voucherApi,
  fundControlApi,
  accountingPeriodApi,
  voucherConfigurationApi,
  costCentreApi,
  chartOfAccountsApi,
  bankAccountApi,
} from "@/lib/api";
import type { AccountingPeriod, BankAccount, ChartOfAccount, CostCentre, FundControl, Voucher, VoucherConfiguration } from "@/lib/types";
import type { VoucherFormValues } from "@/lib/schemas";

export default function EditVoucherPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const voucherId = Number(params.id);

  const [voucher, setVoucher] = React.useState<Voucher | undefined>();
  const [fundControls, setFundControls] = React.useState<FundControl[]>([]);
  const [periods, setPeriods] = React.useState<AccountingPeriod[]>([]);
  const [voucherConfigs, setVoucherConfigs] = React.useState<VoucherConfiguration[]>([]);
  const [costCentres, setCostCentres] = React.useState<CostCentre[]>([]);
  const [chartOfAccounts, setChartOfAccounts] = React.useState<ChartOfAccount[]>([]);
  const [bankAccounts, setBankAccounts] = React.useState<BankAccount[]>([]);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    Promise.all([
      voucherApi.get(voucherId),
      fundControlApi.list(),
      accountingPeriodApi.list(),
      voucherConfigurationApi.list(),
      costCentreApi.list(),
      chartOfAccountsApi.list(),
      bankAccountApi.list(),
    ]).then(([v, fc, p, vc, cc, coa, ba]) => {
      setVoucher(v);
      setFundControls(fc);
      setPeriods(p);
      setVoucherConfigs(vc);
      setCostCentres(cc);
      setChartOfAccounts(coa);
      setBankAccounts(ba);
    });
  }, [voucherId]);

  async function handleSubmit(values: VoucherFormValues) {
    setSubmitting(true);
    try {
      await voucherApi.update(voucherId, values);
      router.push("/vouchers");
    } finally {
      setSubmitting(false);
    }
  }

  if (!voucher) return <p className="text-sm text-muted">Loading…</p>;

  return (
    <div>
      <PageHeader title={`Edit Voucher — ${voucher.voucherNo}`} description="Update voucher details and account lines." />
      <VoucherForm
        initial={voucher}
        fundControls={fundControls}
        periods={periods}
        voucherConfigs={voucherConfigs}
        costCentres={costCentres}
        chartOfAccounts={chartOfAccounts}
        bankAccounts={bankAccounts}
        submitting={submitting}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
